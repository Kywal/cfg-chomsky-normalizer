import assert from "node:assert/strict";
import test from "node:test";
import { createVariable, createTerminal } from "../../../src/grammar/model/constructors";
import { InvalidSymbolError } from "../../../src/grammar/model/errors";

test("rejects invalid variable and terminal names", () => {
  assert.throws(() => createVariable("X_"), InvalidSymbolError);
  assert.throws(() => createTerminal("_"), InvalidSymbolError);
});
