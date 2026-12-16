import assert from "node:assert/strict";
import test from "node:test";
import { readFixture } from "../../utils";
import { parseGrammar } from "../../../src/io/converterFromTextToGrammar";
import { Grammar } from "../../../src/grammar/model/Grammar";
import { removeEmptyProductions } from "../../../src/grammar/simplification/emptyProductionsRemoval";

test("expands repeated indirectly nullable variables and preserves lambda with a fresh start", () => {
  const input = new Grammar(["S", "S_0", "A", "B"], ["a"], "S", [
    ["S", [["A", "A"]]], ["A", [["B"], ["a"]]], ["B", [[], ["A"]]],
  ]);
  const result = removeEmptyProductions(input);
  assert.equal(result.startVariable(), "S_1");
  assert.deepEqual(result.productions().get(result.startVariable()), [["S"], []]);
  const s = [...result.variables()].find((variable) => variable === "S")!;
  assert.deepEqual(result.productions().get(s), [["A", "A"], ["A"]]);
  assert.strictEqual(result, input);
  assert.equal(input.startVariable(), "S_1");
});

test("does not introduce lambda for non-nullable cycles", () => {
  const input = new Grammar(["S", "A"], ["a"], "S", [["S", [["A"]]], ["A", [["S"], ["a"]]]]);
  const original = input.print();
  const result = removeEmptyProductions(input);
  assert.strictEqual(result, input);
  assert.equal(result.startVariable(), "S");
  assert.equal(result.print(), original);
});


test("removes the empty production from the simple fixture", () => {
  const grammar = parseGrammar(readFixture("success/simple/simple-empty-productions.txt"));
  removeEmptyProductions(grammar);

  assert.equal(grammar.startVariable(), "S");
  assert.deepEqual([...grammar.productions()], [
    ["S", [["a", "A"], ["b"], ["a"]]],
    ["A", [["a"]]],
  ]);
});

test("preserves lambda and all nonempty expansions from the complex fixture", () => {
  const grammar = parseGrammar(readFixture("success/complex/complex-empty-productions.txt"));
  removeEmptyProductions(grammar);

  assert.equal(grammar.startVariable(), "S_1");
  assert.deepEqual(grammar.productions().get(grammar.startVariable()), [["S"], []]);
  const start = [...grammar.variables()].find((variable) => variable === "S")!;
  const alternatives = grammar.productions().get(start)!;
  assert.deepEqual(new Set(alternatives.map((alternative) => JSON.stringify(alternative))), new Set([
    ["A", "B", "A"], ["B", "A"], ["A", "A"], ["A"],
    ["A", "B"], ["B"], ["C"],
  ].map((alternative) => JSON.stringify(alternative))));
  for (const [variable, productions] of grammar.productions()) {
    if (variable !== grammar.startVariable()) {
      assert.ok(productions.every((alternative) => alternative.length > 0));
    }
  }
});
