import assert from "node:assert/strict";
import test from "node:test";
import { readFixture } from "../../utils";
import { parseGrammar } from "../../../src/io/converterFromTextToGrammar";
import {
  MalformedGrammarError,
  NonEmptyIntersectionBetweenVarsAndTerminalsError,
  UndeclaredStartVariableError,
  UndeclaredSymbolError,
} from "../../../src/grammar/model/errors";

test("reports invalid declarations and production references", () => {
  assert.throws(() => parseGrammar(readFixture("error/overlapping-symbols.txt")), NonEmptyIntersectionBetweenVarsAndTerminalsError);
  assert.throws(() => parseGrammar(readFixture("error/undeclared-start.txt")), UndeclaredStartVariableError);
  assert.throws(() => parseGrammar(readFixture("error/undeclared-symbol.txt")), UndeclaredSymbolError);
});

test("reports malformed and duplicate production lines", () => {
  assert.throws(() => parseGrammar(readFixture("success/complex/complex-assignment-example.txt").replace("B -> 0", "B -> 0\nB -> 1")), MalformedGrammarError);
  assert.throws(() => parseGrammar(readFixture("error/malformed-production.txt")), MalformedGrammarError);
  assert.throws(() => parseGrammar(readFixture("error/malformed-production.txt").replace("B => 0", "B -> X_")), MalformedGrammarError);
});
