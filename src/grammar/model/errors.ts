/** A validation failure in a grammar or its textual representation. */
export class GrammarError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/** A variable or terminal has an invalid spelling. */
export class InvalidSymbolError extends GrammarError {}

/** A production refers to a symbol absent from the declarations. */
export class UndeclaredSymbolError extends GrammarError {}

/** The initial variable is absent from the variable declaration. */
export class UndeclaredStartVariableError extends GrammarError {}

/** A declaration places the same symbol in the variable and terminal sets. */
export class NonEmptyIntersectionBetweenVarsAndTerminalsError extends GrammarError {}

/** A grammar section or production line does not match the required format. */
export class MalformedGrammarError extends GrammarError {}

/** A symbol cannot be removed while it is referenced by the grammar. */
export class ReferencedSymbolError extends GrammarError {}
