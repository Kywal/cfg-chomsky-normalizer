import assert from "node:assert/strict";
import test from "node:test";
import { readFixture } from "../../utils";
import { parseGrammar } from "../../../src/io/converterFromTextToGrammar";
import { Grammar } from "../../../src/grammar/model/Grammar";
import { removeUnproductiveSymbols, removeUnreachableSymbols } from "../../../src/grammar/simplification/uselessSymbolsRemoval";

test("removes unproductive cycles before finding reachable variables", () => {
  const grammar = new Grammar(["S", "A", "B", "C", "D", "E"], ["a", "b"], "S", [
    ["S", [["A"], ["B", "C"]]], ["A", [["a"]]], ["B", [["b"]]],
    ["C", [["C"]]], ["D", [["E"]]], ["E", [["D"], ["b"]]],
  ]);

  assert.strictEqual(removeUnproductiveSymbols(grammar), grammar);
  assert.deepEqual([...grammar.variables()], ["S", "A", "B", "D", "E"]);
  assert.strictEqual(removeUnreachableSymbols(grammar), grammar);
  assert.deepEqual([...grammar.variables()], ["S", "A"]);
  assert.deepEqual([...grammar.productions()], [["S", [["A"]]], ["A", [["a"]]]]);
  assert.deepEqual([...grammar.alphabet()], ["a", "b"]);
});

test("retains only the initial variable and no rules for an empty language", () => {
  const grammar = parseGrammar(readFixture("success/simple/simple-empty-language.txt"));
  removeUnproductiveSymbols(grammar);
  removeUnreachableSymbols(grammar);
  assert.deepEqual([...grammar.variables()], ["S"]);
  assert.equal(grammar.productions().size, 0);
});

test("preserves a grammar that generates only lambda", () => {
  const grammar = new Grammar(["S", "A"], ["a"], "S", [["S", [[]]], ["A", [["a"]]]]);
  removeUnproductiveSymbols(grammar);
  removeUnreachableSymbols(grammar);
  assert.deepEqual([...grammar.variables()], ["S"]);
  assert.deepEqual(grammar.productions().get(grammar.startVariable()), [[]]);
});

test("finds productive chains and removes disconnected productive cycles", () => {
  const grammar = new Grammar(["S", "A", "B", "C", "D"], ["a"], "S", [
    ["S", [["A"]]], ["A", [["B"]]], ["B", [["a"]]],
    ["C", [["D"], ["a"]]], ["D", [["C"]]],
  ]);
  removeUnproductiveSymbols(grammar);
  removeUnreachableSymbols(grammar);
  assert.deepEqual([...grammar.variables()], ["S", "A", "B"]);
  assert.equal(grammar.productions().size, 3);
});


test("removes useless variables from the simple fixture", () => {
  const grammar = parseGrammar(readFixture("success/simple/simple-unproductive-and-unreachable-variables.txt"));
  removeUnproductiveSymbols(grammar);
  removeUnreachableSymbols(grammar);

  assert.deepEqual([...grammar.variables()], ["S"]);
  assert.deepEqual([...grammar.productions()], [["S", [["a"]]]]);
});

test("removes unproductive and disconnected cycles from the complex fixture", () => {
  const grammar = parseGrammar(readFixture("success/complex/complex-unproductive-and-unreachable-cycles.txt"));
  removeUnproductiveSymbols(grammar);
  assert.deepEqual([...grammar.variables()], ["S", "A", "B", "D", "E"]);

  removeUnreachableSymbols(grammar);
  assert.deepEqual([...grammar.variables()], ["S", "A"]);
  assert.deepEqual([...grammar.productions()], [["S", [["A"]]], ["A", [["a"]]]]);
});


test("removes only the unproductive variable in its fixture", () => {
  const grammar = parseGrammar(readFixture("success/simple/simple-unproductive-variable.txt"));
  removeUnproductiveSymbols(grammar);
  assert.deepEqual([...grammar.variables()], ["S"]);
  assert.deepEqual([...grammar.productions()], [["S", [["a"]]]]);
  removeUnreachableSymbols(grammar);
  assert.deepEqual([...grammar.variables()], ["S"]);
});

test("removes only the unreachable variable in its fixture", () => {
  const grammar = parseGrammar(readFixture("success/simple/simple-unreachable-variable.txt"));
  removeUnproductiveSymbols(grammar);
  assert.deepEqual([...grammar.variables()], ["S", "A"]);
  removeUnreachableSymbols(grammar);
  assert.deepEqual([...grammar.variables()], ["S"]);
  assert.deepEqual([...grammar.productions()], [["S", [["a"]]]]);
});
