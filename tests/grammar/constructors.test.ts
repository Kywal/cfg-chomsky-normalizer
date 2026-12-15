import assert from "node:assert/strict";
import test from "node:test";
import { createVariable, createTerminal } from "../../src/grammar/constructors";
import { InvalidSymbolError } from "../../src/grammar/errors";

test("rejects invalid variable and terminal names", () => {
  assert.throws(() => createVariable("X_"), InvalidSymbolError);
  assert.throws(() => createTerminal("_"), InvalidSymbolError);
});
