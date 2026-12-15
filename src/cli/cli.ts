import { parseArgs } from "node:util";

export interface CliArguments {
  input: string;
  output: string;
  verbose: boolean;
}

/** Validates CLI arguments and returns the paths and logging option. */
export function parseCliArguments(args: string[]): CliArguments {
  const { values, positionals } = parseArgs({
    args,
    options: { verbose: { type: "boolean" } },
    allowPositionals: true,
    tokens: true,
  });

  const [input, output] = positionals;

  if (
    positionals.length !== 2 || 
    input === undefined || 
    output === undefined || 
    input.length === 0 || 
    output.length === 0
  ) {
    throw new Error("Informe os caminhos dos arquivos de entrada e saída.");
  }

  return { input, output, verbose: values.verbose ?? false };
}
