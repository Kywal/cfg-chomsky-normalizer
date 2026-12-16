import assert from "node:assert/strict";
import test from "node:test";
import { readFixture } from "../../utils";
import { parseGrammar } from "../../../src/io/converterFromTextToGrammar";
import { Grammar } from "../../../src/grammar/model/Grammar";
import { binarizeProductions } from "../../../src/grammar/normalization/productionBinarization";

test("binarizes the long production in place", () => {
  const grammar = parseGrammar(readFixture("success/simple/simple-long-production.txt"));
  assert.strictEqual(binarizeProductions(grammar), grammar);
  const productions = new Map<string, string[][]>(grammar.productions());
  assert.deepEqual(productions.get("S"), [["A", "S_0"]]);
  assert.deepEqual(productions.get("S_0"), [["B", "C"]]);
  assert.deepEqual(parseGrammar(grammar.print()), grammar);
});

test("avoids existing names and preserves lambda and empty grammars", () => {
  const grammar = new Grammar(["S", "S_0", "A", "B", "C", "D"], ["a"], "S", [
    ["S", [[], ["A", "B", "C", "D"]]], ["A", [["a"]]],
  ]);
  binarizeProductions(grammar);
  const productions = new Map<string, string[][]>(grammar.productions());
  assert.deepEqual(productions.get("S"), [[], ["A", "S_1"]]);
  assert.deepEqual(productions.get("S_1"), [["B", "S_2"]]);
  assert.deepEqual(productions.get("S_2"), [["C", "D"]]);
  const empty = new Grammar(["S"], [], "S", []);
  binarizeProductions(empty);
  assert.equal(empty.productions().size, 0);
});
