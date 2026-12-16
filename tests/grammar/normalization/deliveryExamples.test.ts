import assert from "node:assert/strict";
import test from "node:test";
import { readFixture } from "../../utils";
import { parseGrammar } from "../../../src/io/converterFromTextToGrammar";
import type { Terminal, Variable } from "../../../src/grammar/model/types";
import { Grammar } from "../../../src/grammar/model/Grammar";
import { removeEmptyProductions } from "../../../src/grammar/simplification/emptyProductionsRemoval";
import { removeUnitProductions } from "../../../src/grammar/simplification/unitProductionsRemoval";
import { removeUnproductiveSymbols, removeUnreachableSymbols } from "../../../src/grammar/simplification/uselessSymbolsRemoval";
import { isolateTerminals } from "../../../src/grammar/normalization/terminalIsolation";
import { binarizeProductions } from "../../../src/grammar/normalization/productionBinarization";

/** Computes all terminal words of bounded length by fixed-point iteration.
 * @param grammar - Grammar to inspect.
 * @param limit - Maximum number of terminal symbols.
 * @returns Derivable words within the bound.
 */
function deriveWords(grammar: Grammar, limit: number): Set<string> {
  const variables = grammar.variables();
  const words = new Map([...variables].map((variable) => [variable, new Set<string>()]));
  let changed = true;

  while (changed) {
    changed = false;
    for (const [variable, alternatives] of grammar.productions()) {
      for (const alternative of alternatives) {
        let partial = new Set([""]);
        for (const symbol of alternative) {
          const choices = variables.has(symbol as Variable) ? words.get(symbol as Variable)! : new Set([symbol]);
          const next = new Set<string>();
          for (const prefix of partial) {
            for (const suffix of choices) {
              if (Array.from(prefix + suffix).length <= limit) next.add(prefix + suffix);
            }
          }
          partial = next;
        }
        for (const word of partial) {
          if (!words.get(variable)!.has(word)) {
            words.get(variable)!.add(word);
            changed = true;
          }
        }
      }
    }
  }

  return words.get(grammar.startVariable())!;
}

test("delivery examples match normalization and have valid Chomsky productions", () => {
  for (const name of ["empty-productions", "unit-productions", "useless-symbols", "empty-language", "complete-normalization"]) {
    const input = parseGrammar(readFixture(`delivery/inputs/${name}.txt`));
    const output = parseGrammar(readFixture(`delivery/outputs/${name}.txt`));
    const expectedWords = deriveWords(input, 4);
    removeEmptyProductions(input);
    removeUnitProductions(input);
    removeUnproductiveSymbols(input);
    removeUnreachableSymbols(input);
    isolateTerminals(input);
    binarizeProductions(input);
    assert.deepEqual(deriveWords(input, 4), expectedWords, name);
    assert.deepEqual(deriveWords(output, 4), expectedWords, name);

    const variables = output.variables();
    const alphabet = output.alphabet();
    const hasLambda = output.productions().get(output.startVariable())?.some((alternative) => alternative.length === 0) ?? false;
    for (const [variable, alternatives] of output.productions()) {
      for (const alternative of alternatives) {
        const lambda = alternative.length === 0 && variable === output.startVariable();
        const terminal = alternative.length === 1 && alphabet.has(alternative[0] as Terminal);
        const binary = alternative.length === 2 && alternative.every((symbol) => variables.has(symbol as Variable));
        assert.ok(lambda || terminal || binary, `${name}: ${variable} -> ${alternative.join(" ")}`);
        if (hasLambda) assert.ok(!alternative.includes(output.startVariable()));
      }
    }
    if (name === "empty-language") assert.equal(output.productions().size, 0);
  }
});
