import { Logger } from "../../logging/Logger";
import { Grammar } from "../model/Grammar";
import type { Alternative, Variable } from "../model/types";
import { generateVariableName } from "../utils";

/** Converts long variable-only alternatives into binary productions in place.
 *
 * Call after terminal isolation, so alternatives with multiple symbols contain
 * only variables. Single-symbol and empty alternatives are left unchanged.
 *
 * @param grammar - Valid grammar to modify in place.
 * @param verbose - Whether to log the completed stage with the initialized logger.
 * @returns The same grammar instance after binarization.
 * @throws If an update or logging fails; applied changes are not rolled back.
 */
export function binarizeProductions(grammar: Grammar, verbose = false): Grammar {
  for (const [variable, alternatives] of grammar.productions()) {
    for (const alternative of alternatives) {
      if (alternative.length > 2) {
        binarizeAlternative(grammar, variable, alternative);
      }
    }
  }

  if (verbose) {
    Logger.getInstance().logGrammar("Production binarization", grammar);
  }

  return grammar;
}

/** Replaces one long alternative with a chain of binary productions.
 *
 * @param grammar - Grammar modified in place; all right-hand symbols must be declared variables.
 * @param variable - Left-hand variable of the original production.
 * @param alternative - Alternative containing at least three variables.
 * @throws If a grammar update fails validation; already applied changes are not rolled back.
 */
function binarizeAlternative(grammar: Grammar, variable: Variable, alternative: Alternative): void {
  grammar.removeProduction(variable, alternative);
  let current = variable;

  for (let index = 0; index < alternative.length - 2; index++) {
    const auxiliary = generateVariableName(grammar.variables());
    grammar.addVariable(auxiliary);
    grammar.addProduction(current, [alternative[index]!, auxiliary]);
    current = auxiliary;
  }

  grammar.addProduction(current, alternative.slice(-2));
}
