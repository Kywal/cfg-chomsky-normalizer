import assert from "node:assert/strict";
import test from "node:test";
import { readFixture } from "../../utils";
import { parseGrammar } from "../../../src/io/converterFromTextToGrammar";
import type { Variable } from "../../../src/grammar/model/types";
import { Grammar } from "../../../src/grammar/model/Grammar";
import { removeEmptyProductions } from "../../../src/grammar/simplification/emptyProductionsRemoval";
import { removeUnitProductions } from "../../../src/grammar/simplification/unitProductionsRemoval";

test("resolves chains, cycles and multiple paths without duplicate productions", () => {
  const grammar = new Grammar(["S", "A", "B", "C"], ["a", "b"], "S", [
    ["S", [["A"], ["B"], ["a"]]],
    ["A", [["B"], ["C"], ["a"]]],
    ["B", [["A"], ["C"], ["b"]]],
    ["C", [["C"], ["a", "b"]]],
  ]);
  const result = removeUnitProductions(grammar);

  assert.strictEqual(result, grammar);
  for (const variable of grammar.variables()) {
    const alternatives = grammar.productions().get(variable) ?? [];
    assert.ok(alternatives.every((item) => !(item.length === 1 && grammar.variables().has(item[0] as Variable))));
    assert.equal(new Set(alternatives.map((alternative) => JSON.stringify(alternative))).size, alternatives.length);
  }
  const start = grammar.productions().get(grammar.startVariable())!;
  assert.deepEqual(
    new Set(
      start.map(
        (alternative) => JSON.stringify(alternative))
    ), 
    new Set(
      [["a"], ["b"], ["a", "b"]].map((alternative) => JSON.stringify(alternative))
    )
  );
});

test("preserves lambda on the fresh initial variable after empty-production removal", () => {
  const grammar = new Grammar(["S", "A"], ["a"], "S", [
    ["S", [["A"]]], ["A", [[], ["a"]]],
  ]);
  removeEmptyProductions(grammar);
  removeUnitProductions(grammar);

  assert.deepEqual(grammar.productions().get(grammar.startVariable()), [[], ["a"]]);
  for (const [variable, alternatives] of grammar.productions()) {
    if (variable !== grammar.startVariable()) {
      assert.ok(alternatives.every((alternative) => alternative.length > 0));
    }
  }
});

test("removes unit-only cycles without creating productions", () => {
  const grammar = new Grammar(["S", "A"], [], "S", [["S", [["A"]]], ["A", [["S"]]]]);
  removeUnitProductions(grammar);
  assert.equal(grammar.productions().size, 0);
});


test("removes the unit production in the simple fixture", () => {
  const grammar = parseGrammar(readFixture("success/simple/simple-unit-productions.txt"));
  removeUnitProductions(grammar);

  assert.deepEqual([...grammar.productions()], [
    ["S", [["b"], ["a"]]],
    ["A", [["a"]]],
  ]);
});

test("resolves cycles and multiple paths in the complex fixture", () => {
  const grammar = parseGrammar(readFixture("success/complex/complex-unit-productions.txt"));
  removeUnitProductions(grammar);

  const expected = new Map<string, string[][]>([
    ["S", [["a"], ["b"], ["a", "b"]]],
    ["A", [["a"], ["b"], ["a", "b"]]],
    ["B", [["a"], ["b"], ["a", "b"]]],
    ["C", [["a"], ["a", "b"]]],
    ["D", [["a"]]],
  ]);

  for (const [variable, alternatives] of grammar.productions()) {
    const actual = alternatives.map((alternative) => JSON.stringify(alternative));
    const desired = expected.get(variable)!.map((alternative) => JSON.stringify(alternative));
    assert.equal(actual.length, desired.length);
    assert.deepEqual(new Set(actual), new Set(desired));
    expected.delete(variable);
  }

  assert.equal(expected.size, 0);
});
