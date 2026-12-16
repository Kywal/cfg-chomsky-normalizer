import { createAlphabet, createProductions, createStartVariable, createTerminal, createVariable, createVariables } from "./constructors";
import { ReferencedSymbolError } from "./errors";
import { validateDisjointSymbols } from "./semanticValidations";
import type { Alphabet, Alternative, Productions, StartVariable, Terminal, Variable, Variables } from "./types";

/** A context-free grammar whose updates preserve its declaration and production invariants. */
export class Grammar {
  private variableSet: Variables;
  private terminalSet: Alphabet;
  private initialVariable: StartVariable;
  private productionMap: Productions;

  /**
   * Creates a validated grammar with independent copies of its declarations and productions.
   * @param variableNames - Declared variable names.
   * @param terminalNames - Declared terminals.
   * @param startName - Name of the initial variable.
   * @param entries - Production variables and tokenized alternatives; an empty alternative denotes lambda.
   * @throws GrammarError if the grammar contains an invalid declaration or production.
   */
  constructor(
    variableNames: Iterable<string>, 
    terminalNames: Iterable<string>, 
    startName: string, 
    entries: Iterable<readonly [string, readonly (readonly string[])[]]>
  ) {
    const names = Array.from(variableNames);
    const terminals = Array.from(terminalNames);

    validateDisjointSymbols(names, terminals);
    this.variableSet = createVariables(names);
    this.terminalSet = createAlphabet(terminals);
    this.initialVariable = createStartVariable(startName, this.variableSet);
    this.productionMap = createProductions(entries, this.variableSet, this.terminalSet);
  }

  /** Returns a copy of the declared variables. */
  variables(): Variables {
    return new Set(this.variableSet);
  }

  /** Returns a copy of the declared terminal alphabet. */
  alphabet(): Alphabet {
    return new Set(this.terminalSet);
  }

  /** Returns the declared initial variable. */
  startVariable(): StartVariable {
    return this.initialVariable;
  }

  /** Returns a deep copy of productions, including their alternatives. */
  productions(): Productions {
    return new Map(
      [...this.productionMap]
      .map(
        ([variable, alternatives]) => [
          variable, 
          alternatives.map((alternative) => [...alternative])
        ]
      )
    );
  }

  /**
   * Adds a variable to the grammar. An existing name leaves the set unchanged.
   * @param name - Variable name to validate and declare.
   * @throws GrammarError if the name is invalid or overlaps the alphabet.
   */
  addVariable(name: string): void {
    validateDisjointSymbols([name], this.terminalSet);
    const variable: Variable = createVariable(name);
    this.variableSet = new Set([...this.variableSet, variable]);
  }

  /**
   * Adds a terminal to the alphabet. An existing terminal leaves the set unchanged.
   * @param name - Terminal to validate and declare.
   * @throws GrammarError if the terminal is invalid or overlaps the variables.
   */
  addTerminal(name: string): void {
    validateDisjointSymbols(this.variableSet, [name]);
    const terminal: Terminal = createTerminal(name);
    this.terminalSet = new Set([...this.terminalSet, terminal]);
  }

  /**
   * Removes an unreferenced variable. A name absent from the set has no effect.
   * @param name - Variable to remove.
   * @throws ReferencedSymbolError if the variable is initial or occurs in a production.
   */
  removeVariable(name: string): void {
    if (!this.variableSet.has(name as Variable)) return;

    if (name === this.initialVariable || this.isReferenced(name as Variable)) {
      throw new ReferencedSymbolError(`Variable is referenced: ${name}`);
    }

    const variables: Variables = new Set(this.variableSet);
    variables.delete(name as Variable);
    this.variableSet = variables;
  }

  /**
   * Changes the initial variable.
   * @param name - Name of the new initial variable.
   * @throws GrammarError if the name is invalid or not declared.
   */
  setStartVariable(name: string): void {
    this.initialVariable = createStartVariable(name, this.variableSet);
  }

  /**
   * Adds an alternative, ignoring duplicates. An empty alternative denotes lambda.
   * @param name - Declared left-hand variable.
   * @param alternative - Sequence of declared symbols.
   * @throws GrammarError if the variable or any symbol is invalid or undeclared.
   */
  addProduction(name: string, alternative: readonly string[]): void {
    const existing = this.productionMap.get(name as Variable) ?? [];
    const validated = createProductions([[name, [...existing, alternative]]], this.variableSet, this.terminalSet);
    const productions: Productions = new Map(this.productionMap);

    for (const [variable, alternatives] of validated) {
      productions.set(variable, alternatives);
    }

    this.productionMap = productions;
  }

  /**
   * Removes a matching alternative and removes the entry when it becomes empty.
   * @param name - Left-hand variable whose alternative should be removed.
   * @param alternative - Exact symbol sequence to remove; an empty sequence denotes lambda.
   */
  removeProduction(name: string, alternative: readonly string[]): void {
    const variable = name as Variable;
    const existing = this.productionMap.get(variable);
    if (existing === undefined) return;

    const remaining: Alternative[] = existing.filter(
        (item) => JSON.stringify(item) !== JSON.stringify(alternative)
    );
    const productions: Productions = new Map(this.productionMap);

    if (remaining.length === 0) {
      productions.delete(variable);
    } else {
      productions.set(variable, remaining);
    }

    this.productionMap = productions;
  }

  /**
   * Validates and serializes the grammar in the format accepted by the parser.
   * @returns A newline-terminated grammar document.
   * @throws GrammarError if any declaration or production is invalid.
   */
  print(): string {
    const validated = new Grammar(
      this.variables(), this.alphabet(), this.startVariable(), this.productions()
    );

    const lines = [
      `Var = {${[...validated.variables()].join(", ")}}`,
      `Alf = {${[...validated.alphabet()].join(", ")}}`,
      `inicial: ${validated.startVariable()}`,
      "Regras: {",
    ];

    for (const [variable, alternatives] of validated.productions()) {
      lines.push(`${variable} -> ${alternatives.map(this.formatAlternative).join(" | ")}`);
    }

    lines.push("}");

    return `${lines.join("\n")}\n`;
  }

  /**
   * Formats one alternative so parsing preserves its symbol boundaries and lambda meaning.
   * @param symbols - Tokenized right-hand symbols.
   * @returns A production alternative in the grammar file format.
   */
  private formatAlternative(symbols: Alternative): string {
    /** Matches a numeric variable suffix at the end of already serialized symbols. */
    const NUMERIC_SUFFIX = /_\d+$/u;

    /** Matches one complete ASCII digit, identifying a terminal that needs separation. */
    const DIGIT_TERMINAL = /^\d$/u;
    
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

  /** Checks whether a symbol occurs on either side of a production. */
  private isReferenced(name: Variable): boolean {
    for (const [variable, alternatives] of this.productionMap) {
      if (variable === name || alternatives.some((alternative) => alternative.includes(name))) {
        return true;
      }
    }
    return false;
  }
  
}
