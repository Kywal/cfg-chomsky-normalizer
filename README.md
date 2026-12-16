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

To use it after building, execute:

```sh
npm start -- [--verbose] <input> <output>
```


To run the TypeScript source without build:

```sh
npm run dev -- [--verbose] <input> <output>
```

Run `npm test` to run the tests. Both `npm run build` and `npm run dev` checks the types of source and tests before compiling/executing the source.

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
npm start -- --verbose tests/fixtures/success/complex/complex-assignment-example.txt result.txt
```

## Fixtures and delivery examples

The `tests/fixtures/` directory contains the following groups:

```text
tests/fixtures/
├── delivery/
│   ├── inputs/
│   └── outputs/
├── error/
└── success/
    ├── complex/
    └── simple/
```

- The `delivery/` fixtures are intended for the assignment submission, with corresponding inputs and outputs in separate directories. These pairs cover empty productions, unit productions, useless symbols, the empty language and a combined normalization case. `npm test` checks their format, normal form and bounded language preservation.
- The `success/` fixtures contain valid grammars grouped by complexity; 
- The `error/` folder contains invalid inputs for validation tests. 

## Report
The report `.pdf` and `.tex` files are in the `report` folder and have been written in Brazilian Portuguese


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
