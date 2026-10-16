#!/usr/bin/env node --experimental-strip-types

import { execute } from "@oclif/core";

await execute({ dir: import.meta.url });
