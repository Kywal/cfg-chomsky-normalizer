import { Logger } from "../../logging/Logger";
import { Grammar } from "../model/Grammar";
import type { Alternative, Terminal, Variable } from "../model/types";
import { generateVariableName } from "../utils";

/** Isolates terminals in alternatives of two or more symbols, modifying the grammar in place.
 *
 * Single-terminal productions and the empty alternative remain unchanged. Each
 * terminal encountered in a longer alternative shares one new auxiliary variable.
 *
 * @param grammar - Valid grammar to modify; its alphabet is preserved.
 * @param verbose - Whether to record the completed stage with the initialized logger.
 * @returns The same grammar instance after terminal isolation.
 * @throws If an update fails validation or logging fails; applied changes are not rolled back.
 */
export function isolateTerminals(grammar: Grammar, verbose = false): Grammar {
  const auxiliaries = new Map<Terminal, Variable>();
  const alphabet = grammar.alphabet();

  for (const [variable, alternatives] of grammar.productions()) {
    for (const alternative of alternatives) {
      if (
        alternative.length > 1 && 
        alternative.some((symbol) => alphabet.has(symbol as Terminal))
      ) {
        const isolated = isolateAlternative(alternative, grammar, auxiliaries);
        grammar.removeProduction(variable, alternative);
        grammar.addProduction(variable, isolated);
      }
    }
  }

  if (verbose) {
    Logger.getInstance().logGrammar("Terminal isolation", grammar);
  }

  return grammar;
}

/** Replaces terminals in a non-unit alternative with reusable auxiliary variables.
 *
 * @param alternative - Production containing at least two symbols.
 * @param grammar - Grammar modified with any required auxiliary declarations and rules.
 * @param auxiliaries - Mapping shared across the stage from terminals to their variables.
 * @returns A new alternative with each terminal replaced by its auxiliary variable.
 */
function isolateAlternative(
  alternative: Alternative,
  grammar: Grammar,
  auxiliaries: Map<Terminal, Variable>
): Alternative {
  const alphabet = grammar.alphabet();
  const result: Alternative = [];

  for (const symbol of alternative) {
    const terminal = symbol as Terminal;
    
    if (alphabet.has(terminal)) {
      let variable = auxiliaries.get(terminal);

      if (variable === undefined) {
        variable = generateVariableName(grammar.variables());
        grammar.addVariable(variable);
        grammar.addProduction(variable, [terminal]);
        auxiliaries.set(terminal, variable);
      }

      result.push(variable);
    } else {
      result.push(symbol);
    }
  }

  return result;
}
