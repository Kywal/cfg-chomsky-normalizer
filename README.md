# CFG Chomsky Normalizer

A TypeScript project for normalizing Context-Free Grammars to Chomsky normal form.

## Requirements

- Node.js 24 and npm

## Installation and build

```sh
npm ci
npm run build
```



## Usage

```sh
npm start -- [--verbose] <input> <output>
```

You can also run the TypeScript code with `npm run dev -- <input> <output>`.

Run `npm test` to run the tests. `npm run build` checks the types of source and tests before compiling the source. `npm run dev` also checks types before starting the program.

### Required arguments

- `<input>` is the path to the file containing the input grammar.
- `<output>` is the exact path to the output grammar file. Its parent directory must exist.

> Invalid arguments produce an error message and exit code 1.

### Options

- `--verbose` records the grammar in each step of the normalization 
process in `output/` under the current working directory. 
The log is named `01-<input-name>.log`, with the next available number 
used on subsequent runs. Existing logs are preserved. Each log entry 
has a sequential index and a labeled separator.

```sh
npm start -- --verbose tests/fixtures/success/complex/01-sucess.txt result.txt
```

## Grammar format

The input and output use the following format, with one variable per production line and `lambda` representing the empty word.

```text
Var = {S, A, B}
Alf = {0, 1}
inicial: S
Regras: {
S -> 0SA0 | 1BS1
A -> 111 | lambda
B -> 0
}
```

## Normalization

The program removes empty and unit productions and useless symbols, isolates terminals in longer alternatives, and binarizes productions. The verbose log records the grammar after each stage. An empty language is reported and written with no rules.
