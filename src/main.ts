import { parseCliArguments } from "./cli/cli";

/** Validates arguments and reports usage errors to standard error. */
function startMainProcess(args: string[]): void {
  try {
    parseCliArguments(args);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    console.error(message);
    console.error("Uso: node build/main.js [--verbose] <entrada> <saída>");
    process.exitCode = 1;
  }
}

startMainProcess(process.argv.slice(2));
