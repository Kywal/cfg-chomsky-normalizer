import { readFileSync, writeFileSync } from "node:fs";
import { Grammar } from "../grammar/Grammar";
import { parseGrammar } from "../grammar/converterFromTextToGrammar";

/** Reads and validates a UTF-8 grammar file.
 * @param path - Input file path.
 * @returns The parsed grammar.
 * @throws If the file cannot be read or the grammar is invalid.
 */
export function readGrammarFile(path: string): Grammar {
  return parseGrammar(readFileSync(path, "utf8"));
}

/** Validates and writes a grammar to a UTF-8 file.
 * @param path - Exact output file path.
 * @param grammar - Grammar to serialize.
 * @throws If serialization or file writing fails.
 */
export function writeGrammarFile(path: string, grammar: Grammar): void {
  const text = grammar.print();
  writeFileSync(path, text, "utf8");
}
