import { parseCliArguments } from "./cli/cli";

/** Valida os argumentos e informa erros de uso na saída de erro. */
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