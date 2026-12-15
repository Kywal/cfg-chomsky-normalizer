# FCG Chomsky Normalizer

Projeto em TypeScript para normalização de gramáticas na Forma Normal de Chomsky.

## Requisitos

- Node.js 24 e npm

## Instalação e compilação

```sh
npm ci
npm run build
```

O código compilado é gerado em `build/`. Execute `npm test` para rodar os testes. Ainda não há testes no projeto.

## Execução

```sh
npm start -- [--verbose] <entrada> <saída>
```

Também é possível executar o código TypeScript com `npm run dev -- <entrada> <saída>`.

### Argumentos obrigatórios

- `<entrada>` é o caminho do arquivo que contém a gramática de entrada.
- `<saída>` é o caminho do arquivo que receberá a gramática convertida.

> Argumentos inválidos produzem uma mensagem de erro e código de saída 1.

### Opções

- `--verbose` ativará o registro da gramática inicial e das etapas da conversão em um arquivo de log.
