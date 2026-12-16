import assert from "node:assert/strict";
import test from "node:test";
import { Grammar } from "../../src/grammar/model/Grammar";
import { ReferencedSymbolError, UndeclaredStartVariableError, UndeclaredSymbolError } from "../../src/grammar/model/errors";

test("edits declared symbols and productions without invalidating references", () => {
  const grammar = new Grammar(["S"], ["a"], "S", [["S", [["a"]]]]);
  grammar.addVariable("A");
  grammar.addVariable("A");
  grammar.addTerminal("b");
  grammar.addProduction("A", ["b"]);
  grammar.addProduction("A", ["b"]);
  grammar.addProduction("A", []);
  assert.equal(grammar.productions().get([...grammar.variables()].find((value) => value === "A")!)?.length, 2);
  assert.throws(() => grammar.removeVariable("A"), ReferencedSymbolError);
  assert.throws(() => grammar.removeVariable("S"), ReferencedSymbolError);
  assert.throws(() => grammar.setStartVariable("X"), UndeclaredStartVariableError);
  assert.throws(() => grammar.addProduction("S", ["x"]), UndeclaredSymbolError);
  grammar.setStartVariable("A");
  grammar.removeProduction("S", ["a"]);
  grammar.removeVariable("S");
  grammar.removeProduction("A", ["b"]);
  grammar.removeProduction("A", []);
  assert.equal(grammar.productions().size, 0);
  assert.deepEqual([...grammar.variables()], ["A"]);
});

test("copies constructor inputs and all returned collections", () => {
  const alternatives = [["a"]];
  const grammar = new Grammar(["S"], ["a"], "S", [["S", alternatives]]);
  alternatives[0]!.push("a");
  (grammar.variables() as unknown as Set<string>).clear();
  (grammar.alphabet() as unknown as Set<string>).clear();
  const productions = grammar.productions() as unknown as Map<string, string[][]>;
  productions.get("S")![0]!.push("a");
  productions.clear();
  assert.deepEqual([...grammar.variables()], ["S"]);
  assert.deepEqual([...grammar.alphabet()], ["a"]);
  assert.deepEqual([...grammar.productions()], [["S", [["a"]]]]);
});
