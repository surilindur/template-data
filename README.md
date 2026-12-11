<p align="center">
  <img src=".github/assets/logo.svg" width="150" alt="logo">
</p>

<p align="center">
  <strong>Template Data</strong>
</p>

<p align="center">
  <a href="https://github.com/idsm-src/template-data/actions/workflows/ci.yml"><img alt="Workflow: CI" src=https://github.com/idsm-src/template-data/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="https://eta.js.org/"><img alt="EJS/Eta" src="https://img.shields.io/badge/%3C%2F%3E-EJS/Eta-%23000000.svg"></a>
  <a href="https://opensource.org/licenses/AGPL-3.0"><img alt="License: AGPL-3.0" src="https://img.shields.io/badge/License-AGPL%203.0-%23663366.svg"></a>
</p>

Templates for visualising RDF data in [IDSM](https://idsm.elixir-czech.cz/),
an integrated small-molecule database with a focus on interoperability,
developed and maintained at [IOCB Prague](https://www.uochb.cz/)
as part of the [ELIXIR Czech](https://www.elixir-czech.cz/) infrastructure to support life-sciences research.

## Development setup

This repository supports [Visual Studio Code Dev Containers](https://code.visualstudio.com/docs/devcontainers/containers),
which is the recommended way to open the repository and do development work.
This helps ensure the required dependencies and extensions are all present,
and may help isolate NPM-sourced packages to avoid potential problems.

After opening the repository in the container, install the dependencies:

```bash
yarn install --immutable
```

The templates can then be prepared and validated:

```bash
yarn run prepare
yarn run validate
```

The templates can also be served with the Python HTTP server for testing purposes:

```bash
python -m http.server -d ./dist 8000
```

This can be tested with `curl`:

```bash
curl http://localhost:8000/inline.nt
curl http://localhost:8000/partial.nt
```

The [template rendering library](https://github.com/idsm-src/template-renderer)
contains more information on the context available to templates.

## Issues

Please feel free to report any issues on the GitHub issue tracker.

## License

This code is copyrighted by [IOCB Prague](https://www.uochb.cz/)
and released under the [AGPL-3.0](http://opensource.org/licenses/AGPL-3.0).
