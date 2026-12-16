import { parseCliArguments } from "./cli/cli";
import { readGrammarFile, writeGrammarFile } from "./io/grammarFiles";
import { removeEmptyProductions } from "./grammar/simplification/emptyProductionsRemoval";
import { removeUnitProductions } from "./grammar/simplification/unitProductionsRemoval";
import { removeUnproductiveSymbols, removeUnreachableSymbols } from "./grammar/simplification/uselessSymbolsRemoval";
import { isolateTerminals } from "./grammar/normalization/terminalIsolation";
import { binarizeProductions } from "./grammar/normalization/productionBinarization";
import { Logger } from "./logging/Logger";

/** Reads and writes a grammar, reporting any argument, validation, or file error. */
function startMainProcess(args: string[]): void {
  try {
    const options = parseCliArguments(args);
    const grammar = readGrammarFile(options.input);

    if (options.verbose) {
      const logger = Logger.getInstance();
      logger.initialize(options.input);
      logger.logGrammar("Initial grammar", grammar);
    }

    removeEmptyProductions(grammar, options.verbose);
    removeUnitProductions(grammar, options.verbose);
    removeUnproductiveSymbols(grammar, options.verbose);
    removeUnreachableSymbols(grammar, options.verbose);

    if (grammar.productions().size === 0) {
      console.log("The grammar generates an empty language.");
    }

    isolateTerminals(grammar, options.verbose);
    binarizeProductions(grammar, options.verbose);

    writeGrammarFile(options.output, grammar);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exitCode = 1;
  }
}

startMainProcess(process.argv.slice(2));
