import assert from "node:assert/strict";
import test from "node:test";
import { readFixture } from "../utils";
import { parseGrammar, formatGrammar } from "../../src/grammar/converterFromTextToGrammar";
import { Grammar } from "../../src/grammar/Grammar";
import { MalformedGrammarError } from "../../src/grammar/errors";

test("parses and round-trips the assignment example", () => {
  const grammar = parseGrammar(readFixture("success/01-sucess.txt").replaceAll("\n", "\r\n"));
  assert.deepEqual([...grammar.productions()].find(([name]) => name === "A")?.[1], [["1", "1", "1"], []]);
  assert.deepEqual(parseGrammar(formatGrammar(grammar)), grammar);
});

test("preserves numeric suffix boundaries and literal lambda terminals", () => {
  const parsed = parseGrammar(readFixture("success/02-sucess.txt"));
  assert.deepEqual(parseGrammar(formatGrammar(parsed)), parsed);

  const grammar = new Grammar(["S", "X_10"], ["1", "l", "a", "m", "b", "d"], "S", [
    ["S", [["X_10", "1"], ["l", "a", "m", "b", "d", "a"]]],
  ]);
  const serialized = formatGrammar(grammar);
  assert.match(serialized, /X_10 1/);
  assert.match(serialized, /l a m b d a/);
  assert.deepEqual(parseGrammar(serialized), grammar);
});

test("accepts empty rules and removes duplicate alternatives", () => {
  assert.equal(parseGrammar(formatGrammar(new Grammar(["S"], [], "S", []))).productions().size, 0);
  assert.deepEqual([...parseGrammar(readFixture("success/01-sucess.txt").replace("A -> 111 | lambda", "A -> lambda | lambda")).productions()].find(([name]) => name === "A")?.[1], [[]]);
});

test("parses whitespace and Unicode symbols and rejects malformed alternatives", () => {
  const text = readFixture("success/02-sucess.txt")
    .replace("Alf = {a, b}", "Alf = {a, b, 😀}")
    .replace("S -> aA | b", "S   ->   😀 A   |   b   ");
  const grammar = parseGrammar(text);

  assert.deepEqual([...grammar.productions()].find(([name]) => name === "S")?.[1], [["😀", "A"], ["b"]]);
  assert.deepEqual(parseGrammar(formatGrammar(grammar)), grammar);
  assert.throws(() => parseGrammar(text.replace("😀 A   |   b", "😀 A |  ")), MalformedGrammarError);
  assert.throws(() => parseGrammar(text.replace("😀 A   |   b", "😀 _A")), MalformedGrammarError);
});
