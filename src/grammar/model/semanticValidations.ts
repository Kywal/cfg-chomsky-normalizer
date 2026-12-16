import { MalformedGrammarError, NonEmptyIntersectionBetweenVarsAndTerminalsError, UndeclaredStartVariableError, UndeclaredSymbolError } from "./errors";
import type { Alphabet, Alternative, Productions, Terminal, Variable, Variables } from "./types";

/** Validates that no raw variable name is also declared as a terminal. */
export function validateDisjointSymbols(variableNames: Iterable<string>, terminalNames: Iterable<string>): void {
  const variables = new Set(variableNames);

  for (const terminal of terminalNames) {
    if (variables.has(terminal)) {
      throw new NonEmptyIntersectionBetweenVarsAndTerminalsError(`Symbol declared as both variable and terminal: ${terminal}`);
    }
  }
}

/** Validates that the initial variable belongs to the declared variable set. */
export function validateStartVariable(variable: Variable, variables: Variables): void {
  if (!variables.has(variable)) {
    throw new UndeclaredStartVariableError(`Initial variable is not declared: ${variable}`);
  }
}

/** Validates all symbols in an alternative and returns a new tokenized sequence. */
export function validateAlternative(
  alternative: readonly string[], 
  variables: Variables, 
  alphabet: Alphabet
): Alternative {
  const symbols: (Variable | Terminal)[] = [];

  for (const symbol of alternative) {
    if (variables.has(symbol as Variable)) {
      symbols.push(symbol as Variable);
    } else if (alphabet.has(symbol as Terminal)) {
      symbols.push(symbol as Terminal);
    } else {
      throw new UndeclaredSymbolError(`Undeclared production symbol: ${symbol}`);
    }
  }

  return symbols;
}

/** Validates a production's declared left-hand variable and the presence of alternatives. */
export function validateProduction(
  variable: Variable, 
  alternatives: readonly (readonly string[])[], 
  variables: Variables, 
  productions: Productions
): void {
  if (!variables.has(variable)) {
    throw new UndeclaredSymbolError(`Undeclared production variable: ${variable}`);
  }

  if (productions.has(variable) || alternatives.length === 0) {
    throw new MalformedGrammarError(`Invalid or duplicate production for ${variable}`);
  }
}
