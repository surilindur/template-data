<p align="center">
  <img src=".github/assets/logo.svg" width="150" alt="logo">
</p>

<p align="center">
  <strong>IDSM RDF Templates</strong>
</p>

<p align="center">
  <a href="https://github.com/surilindur/template-data/actions/workflows/ci.yml"><img alt="Workflow: CI" src=https://github.com/surilindur/template-data/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="https://coveralls.io/github/surilindur/template-data?branch=main"><img alt="Coverage: main" src="https://coveralls.io/repos/github/surilindur/template-data/badge.svg?branch=main"></a>
  <a href="https://www.typescriptlang.org/"><img alt="TypeScript" src="https://img.shields.io/badge/%3C%2F%3E-TypeScript-%230074c1.svg"></a>
  <a href="https://eta.js.org/"><img alt="EJS/Eta" src="https://img.shields.io/badge/%3C%2F%3E-EJS/Eta-%23000000.svg"></a>
  <a href="https://opensource.org/licenses/AGPL-3.0"><img alt="License: AGPL-3.0" src="https://img.shields.io/badge/License-AGPL%203.0-%23663366.svg"></a>
</p>

Templates for visualising RDF data in [IDSM](https://idsm.elixir-czech.cz/),
an integrated small-molecule database with a focus on interoperability,
developed and maintained at [IOCB Prague](https://www.uochb.cz/)
as part of the [ELIXIR Czech](https://www.elixir-czech.cz/) infrastructure to support life-sciences research.

**This is a prototype reimplementation. For the current producton version, see https://github.com/idsm-src/chemweb.**

## Development Setup

This repository supports [Visual Studio Code Dev Containers](https://code.visualstudio.com/docs/devcontainers/containers),
which is the recommended way to open the repository and do development work.
This helps ensure the required dependencies and extensions are all present,
and may help isolate NPM-sourced packages to avoid potential problems.

After opening the repository in the container, install the dependencies:

```bash
yarn install --immutable
```

The template processing script needs to be compiled before use:

```bash
yarn run build
```

Then, the templates can be processed, placing the output into a single RDF file:

```bash
mkdir ./dist
node ./bin/run.js process \
    --data ./data \
    --queries ./data \
    --base http://localhost:8000/ \
    --output ./dist/templates.nt
```

The templates can be served with the Python HTTP server for testing:

```bash
cd ./dist
python -m http.server 8000
```

The application should be reachable at `http://localhost:8000/templates.nt`.

## Template context

The templates, when rendered by the [template renderer](https://github.com/surilindur/template-renderer),
will have the following context provided to them:

```typescript
import type * as RDF from "@rdfjs/types";

interface ITemplateContext {
  /**
   * The term being visualised.
   */
  term: RDF.Term;
  /**
   * Execute the SPARQL ASK query and return the result.
   */
  queryAsk: (
    query: string,
    bindings: Record<string, RDF.NamedNode | RDF.Literal>[],
  ) => Promise<boolean>;
  /**
   * Execute the SPARQL SELECT query and return the first bindings as record.
   */
  querySelect: (
    query: string,
    bindings: Record<string, RDF.NamedNode | RDF.Literal>[],
  ) => Promise<Record<string, RDF.Term> | undefined>;
  /**
   * Execute the SPARQL SELECT query and return all bindings as an array or records.
   */
  querySelectAll: (
    query: string,
    bindings: Record<string, RDF.NamedNode | RDF.Literal>[],
  ) => Promise<Record<string, RDF.Term>[]>;
  /**
   * Generate an HTML visualisation of the term.
   */
  visualiseTerm: (term: RDF.Term) => Promise<string>;
}
```

Errors during template rendering are displayed to the user by the rendering library,
and handling of errors is thus not necessary within the templates themselves.

## Issues

Please feel free to report any issues on the GitHub issue tracker.

## License

This code is copyrighted by [IOCB Prague](https://www.uochb.cz/)
and released under the [AGPL-3.0](http://opensource.org/licenses/AGPL-3.0).
