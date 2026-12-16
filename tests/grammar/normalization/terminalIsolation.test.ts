import assert from "node:assert/strict";
import test from "node:test";
import { readFixture } from "../../utils";
import { parseGrammar } from "../../../src/io/converterFromTextToGrammar";
import { Grammar } from "../../../src/grammar/model/Grammar";
import { isolateTerminals } from "../../../src/grammar/normalization/terminalIsolation";

test("isolates terminals in the simple fixture", () => {
  const grammar = parseGrammar(readFixture("success/simple/simple-terminal-isolation.txt"));
  assert.strictEqual(isolateTerminals(grammar), grammar);
  assert.deepEqual([...grammar.productions()], [
    ["S", [["b"], ["S_0", "A"]]], ["A", [["a"]]], ["S_0", [["a"]]],
  ]);
});

test("reuses auxiliaries and avoids occupied names in the complex fixture", () => {
  const grammar = parseGrammar(readFixture("success/complex/complex-terminal-isolation.txt"));
  isolateTerminals(grammar);
  const productions = new Map<string, string[][]>(grammar.productions());

  assert.deepEqual(productions.get("S"), [[], ["S_2", "A", "S_2"], ["S_2", "S_3"]]);
  assert.deepEqual(productions.get("A"), [["a"], ["S_3", "A"]]);
  assert.deepEqual(productions.get("S_2"), [["a"]]);
  assert.deepEqual(productions.get("S_3"), [["b"]]);
  assert.deepEqual(parseGrammar(grammar.print()), grammar);
});

test("preserves an empty production set", () => {
  const grammar = new Grammar(["S"], ["a"], "S", []);
  isolateTerminals(grammar);
  assert.equal(grammar.productions().size, 0);
  assert.deepEqual([...grammar.variables()], ["S"]);
});
