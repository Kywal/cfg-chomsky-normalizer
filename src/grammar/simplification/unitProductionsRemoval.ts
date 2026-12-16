import { Logger } from "../../logging/Logger";
import { Grammar } from "../model/Grammar";
import type { Alternative, Productions, Variable, Variables } from "../model/types";

/** Removes unit productions in place, preserving all reachable non-unit alternatives.
 *
 * Run after empty-production removal: only the initial variable may derive lambda,
 * and that initial variable must not appear on any production's right-hand side.
 * The original production snapshot is used for every closure, including cycles.
 *
 * @param grammar - Valid grammar to modify in place.
 * @param verbose - Whether to record the completed stage with the initialized logger.
 * @returns The same grammar instance after unit-production removal.
 * @throws If a grammar update fails validation or logging fails. Applied changes are not rolled back.
 */
export function removeUnitProductions(grammar: Grammar, verbose = false): Grammar {
  const variables = grammar.variables();
  const productions = grammar.productions();

  for (const variable of variables) {
    const reachable = findUnitClosure(variable, productions, variables);
    removeUnitProdsAndConnectRemainingVariables(variable, reachable, grammar);
  }

  if (verbose) Logger.getInstance().logGrammar("Unit productions removal", grammar);

  return grammar;
}

/** Replaces a variable's unit productions with non-unit alternatives from its closure.
 *
 * Reads a snapshot of the grammar at the start of this operation, removes the
 * variable's unit alternatives, and adds alternatives from every reachable
 * variable. Grammar methods validate additions and ignore duplicates. Earlier
 * updates to other variables may already be present in the snapshot.
 *
 * @param variable - Declared variable whose productions are updated.
 * @param reachable - Unit-production closure computed from the original grammar,
 * including the variable itself.
 * @param grammar - Grammar modified in place; its declarations remain unchanged.
 * @throws If an addition fails validation; previously applied changes are not rolled back.
 */
function removeUnitProdsAndConnectRemainingVariables(
    variable: Variable,
    reachable: Variables,
    grammar: Grammar
): void {
  const variables = grammar.variables();
  const productions = grammar.productions();

  for (const alternative of productions.get(variable) ?? []) {
    if (findUnitVariable(alternative, variables) !== undefined) {
      grammar.removeProduction(variable, alternative);
    }
  }

  for (const target of reachable) {
    for (const alternative of productions.get(target) ?? []) {
      if (findUnitVariable(alternative, variables) === undefined) {
        grammar.addProduction(variable, alternative);
      }
    }
  }
}

/** Finds variables reachable through zero or more unit productions.
 *
 * @param start - Variable whose unit-production closure is computed.
 * @param productions - Snapshot of the original productions.
 * @param variables - Declared variables used to distinguish terminals.
 * @returns The reachable variables, including the starting variable.
 */
function findUnitClosure(start: Variable, productions: Productions, variables: Variables): Variables {
  const reachable: Variables = new Set([start]);
  const pending: Variable[] = [start];

  while (pending.length > 0) {
    const current = pending.pop();
    const safeAlternatives = current === undefined ? [] : productions.get(current);

    for (const alternative of safeAlternatives ?? []) {
      const target = findUnitVariable(alternative, variables);

      if (target !== undefined && !reachable.has(target)) {
        reachable.add(target);
        pending.push(target);
      }
    }
  }

  return reachable;
}

/** Identifies an alternative consisting of one declared variable.
 *
 * @param alternative - Production alternative to inspect.
 * @param variables - Declared variables of the grammar.
 * @returns The variable on the right-hand side, or undefined for a non-unit alternative.
 */
function findUnitVariable(alternative: Alternative, variables: Variables): Variable | undefined {
  const symbol = alternative[0];

  if (
      alternative.length === 1 &&
      symbol !== undefined &&
      variables.has(symbol as Variable)
  ) {
    return symbol as Variable;
  }

  return undefined;
}
