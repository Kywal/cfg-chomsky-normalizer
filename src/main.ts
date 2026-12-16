import { parseCliArguments } from "./cli/cli";
import { readGrammarFile, writeGrammarFile } from "./io/grammarFiles";

/** Reads and writes a grammar, reporting any argument, validation, or file error. */
function startMainProcess(args: string[]): void {
  try {
    const options = parseCliArguments(args);
    const grammar = readGrammarFile(options.input);

    writeGrammarFile(options.output, grammar);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exitCode = 1;
  }
}

startMainProcess(process.argv.slice(2));
