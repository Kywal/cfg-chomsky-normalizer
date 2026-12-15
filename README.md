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

### Required arguments

- `<input>` is the path to the file containing the input grammar.
- `<output>` is the path to the file that will contain the converted grammar.

> Invalid arguments produce an error message and exit code 1.

### Options

- `--verbose` will enable logging of the initial grammar and each conversion step to a log file.
