import { Logger } from "../../logging/Logger";
import { Grammar } from "../model/Grammar";
import type { Variable, Variables } from "../model/types";

/** Finds variables that derive a word containing only terminals, including lambda.
 *
 * @param grammar - Grammar whose productions are inspected.
 * @returns Productive variables computed to a fixed point.
 */
function findProductiveVariables(grammar: Grammar): Variables {
  const productive: Variables = new Set();
  const variables = grammar.variables();
  const productions = grammar.productions();
  let changed = true;

  while (changed) {
    changed = false;

    for (const [variable, alternatives] of productions) {
      const derivesTerminals = alternatives.some((alternative) =>
        alternative.every((symbol) => !variables.has(symbol as Variable) || productive.has(symbol as Variable))
      );

      if (!productive.has(variable) && derivesTerminals) {
        productive.add(variable);
        changed = true;
      }
    }
  }

  return productive;
}

/** Finds variables reachable from the initial variable through production alternatives.
 *
 * @param grammar - Grammar whose productions are inspected.
 * @returns Reachable variables, including the initial variable.
 */
function findReachableVariables(grammar: Grammar): Variables {
  const variables = grammar.variables();
  const productions = grammar.productions();
  const reachable: Variables = new Set([grammar.startVariable()]);
  const pending: Variable[] = [grammar.startVariable()];

  while (pending.length > 0) {
    const current = pending.pop();
    if (current === undefined) break;

    for (const alternative of productions.get(current) ?? []) {
      for (const symbol of alternative) {
        const variable = symbol as Variable;

        if (variables.has(variable) && !reachable.has(variable)) {
          reachable.add(variable);
          pending.push(variable);
        }
      }
    }
  }

  return reachable;
}

/** Removes productions referencing discarded variables before removing declarations.
 *
 * The initial variable remains declared even when absent from the retained set,
 * so an empty language is represented by a grammar with no productions.
 *
 * @param grammar - Grammar modified in place through its public methods.
 * @param retained - Variables to retain in addition to the initial variable.
 */
function removeOtherVariables(grammar: Grammar, retained: Variables): void {
  const variables = grammar.variables();
  const start = grammar.startVariable();

  for (const [variable, alternatives] of grammar.productions()) {
    for (const alternative of alternatives) {
      const referencesDiscarded = alternative.some((symbol) =>
        variables.has(symbol as Variable) && !retained.has(symbol as Variable)
      );

      if (!retained.has(variable) || referencesDiscarded) {
        grammar.removeProduction(variable, alternative);
      }
    }
  }

  for (const variable of variables) {
    if (variable !== start && !retained.has(variable)) {
      grammar.removeVariable(variable);
    }
  }
}

/** Removes variables that cannot derive a terminal word and their productions.
 *
 * @param grammar - Valid grammar modified in place; its alphabet is preserved.
 * @param verbose - Whether to record this stage using the initialized logger.
 * @returns The same grammar instance. If its initial variable is improductive,
 * the resulting production set is empty.
 * @throws If logging fails; changes already applied are not rolled back.
 */
export function removeUnproductiveSymbols(grammar: Grammar, verbose = false): Grammar {
  const productive = findProductiveVariables(grammar);
  removeOtherVariables(grammar, productive);

  if (verbose) {
    Logger.getInstance().logGrammar("Unproductive symbols removal", grammar);
  }

  return grammar;
}

/** Removes variables unreachable from the initial variable and their productions.
 *
 * Call after removing improductive symbols to avoid retaining variables reachable
 * only through productions that can never derive a terminal word.
 *
 * @param grammar - Valid grammar modified in place; its alphabet is preserved.
 * @param verbose - Whether to record this stage using the initialized logger.
 * @returns The same grammar instance after unreachable variables are removed.
 * @throws If logging fails; changes already applied are not rolled back.
 */
export function removeUnreachableSymbols(grammar: Grammar, verbose = false): Grammar {
  removeOtherVariables(grammar, findReachableVariables(grammar));

  if (verbose) {
    Logger.getInstance().logGrammar("Unreachable symbols removal", grammar);
  }

  return grammar;
}
