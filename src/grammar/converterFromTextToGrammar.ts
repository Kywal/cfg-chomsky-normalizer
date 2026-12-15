import { Grammar } from "./Grammar";
import { MalformedGrammarError } from "./errors";

/** Matches the entire Var declaration; group 1 contains its comma-separated contents. Whitespace is accepted around its delimiters. */
const VARIABLES_DECLARATION = /^Var\s*=\s*\{(.*)\}$/u;

/** Matches the entire Alf declaration; group 1 contains its comma-separated contents. Whitespace is accepted around its delimiters. */
const ALPHABET_DECLARATION = /^Alf\s*=\s*\{(.*)\}$/u;

/** Matches one or more whitespace characters at the beginning of the remaining input. */
const LEADING_WHITESPACE = /^\s+/u;

/** Matches an initial uppercase ASCII variable with an optional numeric underscore suffix. */
const LEADING_VARIABLE = /^[A-Z](?:_\d+)?/u;

/** Matches the complete initial declaration; group 1 contains its non-whitespace variable name. */
const START_DECLARATION = /^inicial\s*:\s*(\S+)$/u;

/** Matches a complete rule; group 1 is its variable and group 2 contains its alternatives. */
const PRODUCTION_LINE = /^([A-Z](?:_\d+)?)\s*->(.*)$/u;

/** Matches LF and CRLF line endings. */
const LINE_ENDING = /\r?\n/u;

/** Matches the complete opening line of the production section. */
const RULES_OPENING = /^Regras\s*:\s*\{$/u;

/** Matches a numeric variable suffix at the end of already serialized symbols. */
const NUMERIC_SUFFIX = /_\d+$/u;

/** Matches one complete ASCII digit, identifying a terminal that needs separation. */
const DIGIT_TERMINAL = /^\d$/u;

/**
 * Reads a comma-separated declaration from one grammar section.
 * @param line - The complete declaration line.
 * @param name - The expected section label.
 * @returns The declared names, in their original order.
 * @throws MalformedGrammarError if the declaration is malformed.
 */
function parseDeclaration(line: string, name: string): string[] {
  const match = (name === "Var" ? VARIABLES_DECLARATION : ALPHABET_DECLARATION).exec(line);
  
  if (match?.[1] === undefined) {
    throw new MalformedGrammarError(`Invalid ${name} declaration: ${line}`);
  }
  
  if (match[1].trim() === "") {
    return [];
  }
  
  const values = match[1].split(",").map((value) => value.trim());
  
  if (values.some((value) => value.length === 0)) {
    throw new MalformedGrammarError(`Invalid ${name} declaration: ${line}`);
  }
  
  return values;
}

/**
 * Tokenizes an alternative while retaining variable suffix boundaries.
 * @param text - The right-hand alternative, with optional whitespace between symbols.
 * @returns An empty array for lambda or the sequence of symbol names.
 * @throws MalformedGrammarError if the alternative is empty or has an invalid variable suffix.
 */
function parseAlternative(text: string): string[] {
  const alternative = text.trim();

  if (alternative === "lambda") {
    return [];
  }

  if (alternative.length === 0) {
    throw new MalformedGrammarError("An empty alternative must be written as lambda");
  }

  return tokenizeAlternative(alternative);
}

/**
 * Reads a nonempty alternative one token at a time, ignoring separating whitespace.
 * @param alternative - Trimmed production alternative.
 * @returns The symbol names in their original order.
 * @throws MalformedGrammarError if an underscore cannot belong to a variable.
 */
function tokenizeAlternative(alternative: string): string[] {
  const symbols: string[] = [];
  let index = 0;

  while (index < alternative.length) {
    const remaining = alternative.slice(index);
    const whitespace = LEADING_WHITESPACE.exec(remaining);

    if (whitespace) {
      index += whitespace[0].length;
    } else {
      const symbol = readAlternativeSymbol(remaining, alternative);
      symbols.push(symbol);
      index += symbol.length;
    }
  }

  return symbols;
}

/**
 * Reads a variable or one Unicode terminal at the start of an alternative.
 * @param remaining - Unconsumed portion of the alternative.
 * @param alternative - Full alternative, used in diagnostics.
 * @returns The next symbol, including all digits of a variable suffix.
 * @throws MalformedGrammarError if the next character is an underscore.
 */
function readAlternativeSymbol(remaining: string, alternative: string): string {
  const variable = LEADING_VARIABLE.exec(remaining);

  if (variable) {
    return variable[0];
  }

  const codePoint = remaining.codePointAt(0);
  const character = codePoint === undefined ? undefined : String.fromCodePoint(codePoint);

  if (character === undefined || character === "_") {
    throw new MalformedGrammarError(`Invalid symbol in alternative: ${alternative}`);
  }

  return character;
}

/**
 * Extracts the initial variable name from its declaration.
 * @param line - The complete initial variable declaration.
 * @returns The declared name, before semantic validation.
 * @throws MalformedGrammarError if the declaration has invalid syntax.
 */
function parseStartVariable(line: string): string {
  const match = START_DECLARATION.exec(line);
  
  if (match?.[1] === undefined) {
    throw new MalformedGrammarError(`Invalid initial variable declaration: ${line}`);
  }

  return match[1];
}

/**
 * Parses a production line into its left-hand variable and tokenized alternatives.
 * @param line - A single production line.
 * @returns The variable name and its alternatives.
 * @throws MalformedGrammarError if the line or an alternative is malformed.
 */
function parseProductionLine(line: string): [string, string[][]] {
  const match = PRODUCTION_LINE.exec(line);
  
  if (match?.[1] === undefined || match[2] === undefined) {
    throw new MalformedGrammarError(`Malformed production line: ${line}`);
  }

  return [match[1], match[2].split("|").map(parseAlternative)];
}

/**
 * Parses a grammar in the assignment format and validates every declared and used symbol.
 * Blank lines and whitespace around grammar syntax are ignored. Whitespace can also separate
 * symbols, preserving a boundary between a numeric variable suffix and a digit terminal.
 * 
 * @param text - Complete UTF-8 grammar file content, decoded as a string.
 * @returns A validated grammar whose production alternatives are tokenized.
 * @throws GrammarError if the syntax or any grammar declaration is invalid.
 */
export function parseGrammar(text: string): Grammar {
  const lines = text.split(LINE_ENDING).map((line) => line.trim()).filter((line) => line !== "");
  const [variablesLine, alphabetLine, startLine, rulesLine] = lines;
  
  if (
    variablesLine === undefined || 
    alphabetLine === undefined || 
    startLine === undefined || 
    rulesLine === undefined
  ) {
    throw new MalformedGrammarError("Missing grammar sections");
  }
  
  const variables = parseDeclaration(variablesLine, "Var");
  const alphabet = parseDeclaration(alphabetLine, "Alf");
  const startVariable = parseStartVariable(startLine);
  
  if (!RULES_OPENING.test(rulesLine) || lines.at(-1) !== "}" || lines.length < 5) {
    throw new MalformedGrammarError("Invalid production section");
  }
  
  const entries = lines.slice(4, -1).map(parseProductionLine);
  
  return new Grammar(variables, alphabet, startVariable, entries);
}

/**
 * Formats one alternative so parsing preserves its symbol boundaries and lambda meaning.
 * @param symbols - Tokenized right-hand symbols.
 * @returns A production alternative in the grammar file format.
 */
function formatAlternative(symbols: readonly string[]): string {
  if (symbols.length === 0) {
    return "lambda";
  }
  
  let result = "";
  
  for (const symbol of symbols) {
    if (NUMERIC_SUFFIX.test(result) && DIGIT_TERMINAL.test(symbol)) {
      result += " ";
    }

    result += symbol;
  }

  if (result === "lambda") {
    return symbols.join(" ");
  }

  return result;
}

/**
 * Validates and serializes a grammar in a deterministic, readable assignment format.
 * @param grammar - Grammar to validate and serialize.
 * @returns A newline-terminated document that can be read by {@link parseGrammar}.
 * @throws GrammarError if the grammar contains an invalid declaration or production.
 */
export function formatGrammar(grammar: Grammar): string {
  const validated = new Grammar(
    grammar.variables(), grammar.alphabet(), grammar.startVariable(), grammar.productions()
  );
  
  const lines = [
    `Var = {${[...validated.variables()].join(", ")}}`,
    `Alf = {${[...validated.alphabet()].join(", ")}}`,
    `inicial: ${validated.startVariable()}`,
    "Regras: {",
  ];
  
  for (const [variable, alternatives] of validated.productions()) {
    lines.push(`${variable} -> ${alternatives.map(formatAlternative).join(" | ")}`);
  }

  lines.push("}");
  
  return `${lines.join("\n")}\n`;
}
