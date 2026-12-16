
/** A nonterminal consisting of an uppercase ASCII letter and an optional numeric suffix. */
export type Variable = string & { readonly __variable: unique symbol };

/** A single terminal character representable in the grammar file format. */
export type Terminal = string & { readonly __terminal: unique symbol };

/** A set of declared nonterminals. */
export type Variables = ReadonlySet<Variable>;

/** A set of declared terminals. */
export type Alphabet = ReadonlySet<Terminal>;

/** A declared initial nonterminal. */
export type StartVariable = Variable & { readonly __startVariable: unique symbol };

/** An ordered sequence of symbols. An empty sequence represents lambda. */
export type Alternative = readonly (Variable | Terminal)[];

/** Production alternatives grouped by their left-hand variable. */
export type Productions = ReadonlyMap<Variable, readonly Alternative[]>;

