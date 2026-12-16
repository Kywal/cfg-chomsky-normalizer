import assert from "node:assert/strict";
import test from "node:test";
import { readFixture } from "../utils";
import { parseGrammar } from "../../src/io/converterFromTextToGrammar";
import { Grammar } from "../../src/grammar/model/Grammar";
import { MalformedGrammarError } from "../../src/grammar/model/errors";

test("parses and round-trips the assignment example", () => {
  const grammar = parseGrammar(readFixture("success/complex/complex-assignment-example.txt").replaceAll("\n", "\r\n"));
  assert.deepEqual([...grammar.productions()].find(([name]) => name === "A")?.[1], [["1", "1", "1"], []]);
  assert.deepEqual(parseGrammar(grammar.print()), grammar);
});

test("preserves numeric suffix boundaries and literal lambda terminals", () => {
  const parsed = parseGrammar(readFixture("success/simple/simple-basic-grammar.txt"));
  assert.deepEqual(parseGrammar(parsed.print()), parsed);

  const grammar = new Grammar(["S", "X_10"], ["1", "l", "a", "m", "b", "d"], "S", [
    ["S", [["X_10", "1"], ["l", "a", "m", "b", "d", "a"]]],
  ]);
  const serialized = grammar.print();
  assert.match(serialized, /X_10 1/);
  assert.match(serialized, /l a m b d a/);
  assert.deepEqual(parseGrammar(serialized), grammar);
});

test("accepts empty rules and removes duplicate alternatives", () => {
  assert.equal(parseGrammar(new Grammar(["S"], [], "S", []).print()).productions().size, 0);
  assert.deepEqual([...parseGrammar(readFixture("success/complex/complex-assignment-example.txt").replace("A -> 111 | lambda", "A -> lambda | lambda")).productions()].find(([name]) => name === "A")?.[1], [[]]);
});

test("parses whitespace and Unicode symbols and rejects malformed alternatives", () => {
  const text = readFixture("success/simple/simple-basic-grammar.txt")
    .replace("Alf = {a, b}", "Alf = {a, b, 😀}")
    .replace("S -> aA | b", "S   ->   😀 A   |   b   ");
  const grammar = parseGrammar(text);

  assert.deepEqual([...grammar.productions()].find(([name]) => name === "S")?.[1], [["😀", "A"], ["b"]]);
  assert.deepEqual(parseGrammar(grammar.print()), grammar);
  assert.throws(() => parseGrammar(text.replace("😀 A   |   b", "😀 A |  ")), MalformedGrammarError);
  assert.throws(() => parseGrammar(text.replace("😀 A   |   b", "😀 _A")), MalformedGrammarError);
});
