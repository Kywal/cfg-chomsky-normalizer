import { Logger } from "../../logging/Logger";
import { Grammar } from "../model/Grammar";
import type {Alternative, Terminal, Variable, Variables} from "../model/types";
import { generateVariableName } from "../utils";

/** Removes empty productions while preserving the language, including lambda.
 *
 * @param grammar - Valid grammar whose productions and initial variable are modified in place.
 * @param verbose - Whether to record the completed stage using the initialized logger.
 * @returns The same grammar instance, with lambda only on a fresh initial variable when needed.
 * @throws If a grammar update fails validation or the requested log cannot be written. Changes already applied are not rolled back.
 */
export function removeEmptyProductions(grammar: Grammar, verbose = false): Grammar {
  const varsWhoDeriveLambda = findVariablesWhoDeriveLambda(grammar);

  expandAndAddAlternatives(grammar, varsWhoDeriveLambda);

  const start = grammar.startVariable();
  if (varsWhoDeriveLambda.has(start)) {
    const newStart = generateVariableName(grammar.variables());
    grammar.addVariable(newStart);
    grammar.setStartVariable(newStart);
    grammar.addProduction(newStart, [start]);
    grammar.addProduction(newStart, []);
  }

  if (verbose) {
    Logger.getInstance().logGrammar("Empty productions removal", grammar);
  }

  return grammar;
}

/** Finds all variables that derive the empty word, including through cycles.
 *
 * @param grammar - Grammar to inspect.
 * @returns Names of nullable variables.
 */
function findVariablesWhoDeriveLambda(grammar: Grammar): Variables {
  const varsWhoDeriveLambda: Variables = new Set();
  let changed = true;

  while (changed) {
    changed = false;

    for (const [variable, alternatives] of grammar.productions()) {
      const isThereSomeAlternativeThatDerivesLambda = alternatives.some(
          (alternative) => alternative.every(
              (symbol) => varsWhoDeriveLambda.has(symbol as Variable)
          )
      )

      if (
          !varsWhoDeriveLambda.has(variable)  &&
          isThereSomeAlternativeThatDerivesLambda
      ) {
        varsWhoDeriveLambda.add(variable);
        changed = true;
      }
    }
  }

  return varsWhoDeriveLambda;
}

/** Removes empty alternatives and adds nonempty expansions to the grammar.
 *
 * @param grammar - Grammar whose productions are updated in place.
 * @param varsWhoDeriveLambda - Variables that derive lambda in the original grammar.
 */
function expandAndAddAlternatives(grammar: Grammar, varsWhoDeriveLambda: Variables): void {
  for (const [variable, alternatives] of grammar.productions()) {
    for (const alternative of alternatives) {
      if (alternative.length === 0) {
        grammar.removeProduction(variable, alternative);
      } else {
        for (const expanded of expandAlternative(alternative, varsWhoDeriveLambda)) {
          grammar.addProduction(variable, expanded);
        }
      }
    }

  }
}

/** Generates distinct nonempty alternatives by omitting nullable occurrences.
 *
 * @param alternative - Original sequence of grammar symbols.
 * @param varsWhoDeriveLambda - Names that derive lambda.
 * @returns All distinct nonempty sequences obtainable by omission.
 */
function expandAlternative(alternative: Alternative, varsWhoDeriveLambda: Variables): Alternative[] {
  let sequences: Alternative[] = [[]];

  for (const symbol of alternative) {
    sequences = extendAlternatives(sequences, symbol, varsWhoDeriveLambda);
  }

  return sequences.filter((sequence) => sequence.length > 0);
}

/** Extends each partial alternative, also retaining it when the symbol derives lambda.
 *
 * @param alternatives - Partial alternatives built so far.
 * @param symbol - Next terminal or variable to consider.
 * @param varsWhoDeriveLambda - Variables that derive lambda.
 * @returns Distinct alternatives with and, when allowed, without the symbol.
 */
function extendAlternatives(
  alternatives: Alternative[],
  symbol: Variable | Terminal,
  varsWhoDeriveLambda: Variables
): Alternative[] {
  const extendedAlternatives = alternatives.map(
      (alternative) => [...alternative, symbol]
  );

  if (varsWhoDeriveLambda.has(symbol as Variable)) {
    extendedAlternatives.push(...alternatives);
  }

  return removeDuplicateAlternatives(extendedAlternatives);
}

/** Removes duplicate symbol sequences while retaining their original order.
 *
 * @param alternatives - Alternatives to deduplicate.
 * @returns One alternative for each distinct sequence of symbols.
 */
function removeDuplicateAlternatives(alternatives: Alternative[]): Alternative[] {
  return [
      ...new Map(
          alternatives.map(
              (alternative) => [JSON.stringify(alternative), alternative]
          )
      ).values()
  ];
}
