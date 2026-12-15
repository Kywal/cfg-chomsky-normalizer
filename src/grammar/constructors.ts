import { InvalidSymbolError } from "./errors";
import { validateStartVariable, validateAlternative, validateProduction } from "./semanticValidations";
import type { Alphabet, Alternative, Productions, StartVariable, Terminal, Variable, Variables } from "./types";

/** Matches a complete ASCII uppercase variable with an optional
 *  underscore and one or more digits. 
 * Anchors require the entire input to match. 
 */
const VARIABLE_PATTERN = /^[A-Z](?:_\d+)?$/u;

/** Matches uppercase Unicode letters, underscores, 
 * whitespace, and delimiters forbidden in terminals. 
 * The Unicode flag enables Unicode property matching. 
 */
const INVALID_TERMINAL_PATTERN = /[\p{Lu}_\s,{}|]/u;

/**
 * Validates and constructs a nonterminal name.
 * @param value - An uppercase ASCII letter, optionally followed by `_` and digits.
 * @returns The validated variable.
 * @throws InvalidSymbolError if the name does not follow the variable convention.
 */
export function createVariable(value: string): Variable {
  if (!VARIABLE_PATTERN.test(value)) {
    throw new InvalidSymbolError(`Invalid variable: ${JSON.stringify(value)}`);
  }
  
  return value as Variable;
}

/**
 * Validates and constructs a terminal.
 * @param value - One Unicode character, excluding uppercase letters, whitespace and grammar delimiters.
 * @returns The validated terminal.
 * @throws InvalidSymbolError if the character cannot be represented in the file format.
 */
export function createTerminal(value: string): Terminal {
  if (Array.from(value).length !== 1 || INVALID_TERMINAL_PATTERN.test(value)) {
    throw new InvalidSymbolError(`Invalid terminal: ${JSON.stringify(value)}`);
  }

  return value as Terminal;
}

/**
 * Validates the names and constructs a set of variables.
 * @param values - Variable names. Duplicate declarations are collapsed.
 * @returns The validated set of variables.
 * @throws InvalidSymbolError if a name is invalid.
 */
export function createVariables(values: Iterable<string>): Variables {
  return new Set(Array.from(values, createVariable));
}

/**
 * Validates the characters and constructs an alphabet.
 * @param values - Terminal characters. Duplicate declarations are collapsed.
 * @returns The validated alphabet.
 * @throws InvalidSymbolError if a terminal is invalid.
 */
export function createAlphabet(values: Iterable<string>): Alphabet {
  return new Set(Array.from(values, createTerminal));
}

/**
 * Validates the initial variable against the declared variables.
 * @param value - Initial variable name.
 * @param variables - Declared nonterminals.
 * @returns The validated initial variable.
 * @throws InvalidSymbolError if the name is invalid.
 * @throws UndeclaredStartVariableError if the variable is not declared.
 */
export function createStartVariable(value: string, variables: Variables): StartVariable {
  const variable = createVariable(value);
  validateStartVariable(variable, variables);
  return variable as StartVariable;
}

/**
 * Validates productions against the declared symbols and removes duplicate alternatives.
 * @param entries - Left-hand variable names and tokenized alternatives.
 * @param variables - Declared variables.
 * @param alphabet - Declared terminals.
 * @returns A new map containing validated and deduplicated alternatives.
 * @throws UndeclaredSymbolError if a left-hand or right-hand symbol is not declared.
 * @throws MalformedGrammarError if a variable has no alternatives or appears twice.
 */
export function createProductions(
  entries: Iterable<readonly [string, readonly (readonly string[])[]]>,
  variables: Variables,
  alphabet: Alphabet,
): Productions {
  const productions = new Map<Variable, Alternative[]>();
  
  for (const [name, alternatives] of entries) {
    const variable = createVariable(name);
    validateProduction(variable, alternatives, variables, productions);
    const uniqueAlternatives = new Map<string, Alternative>();
    
    for (const alternative of alternatives) {
      const symbols = validateAlternative(alternative, variables, alphabet);
      uniqueAlternatives.set(JSON.stringify(symbols), symbols);
    }

    productions.set(variable, [...uniqueAlternatives.values()]);
  }

  return productions;
}

