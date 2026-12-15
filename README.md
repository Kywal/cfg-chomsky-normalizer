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

Run `npm test` to run the tests. `npm run build` checks the types of source and tests before compiling the source. `npm run dev` also checks types before starting the program. The CLI currently validates arguments only; file processing and normalization are planned for later stages.

### Required arguments

- `<input>` is the path to the file containing the input grammar.
- `<output>` is the path to the file that will contain the converted grammar.

> Invalid arguments produce an error message and exit code 1.

### Options

- `--verbose` will enable logging of the initial grammar and each conversion step to a log file.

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
