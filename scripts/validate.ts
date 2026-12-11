#!/usr/bin/env node

import { validateShacl } from "@rudof/rudof";
import type { ShaclValidationEntry, ShaclValidationReport } from "@rudof/rudof";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

export interface IFlags {
  data: string;
  shapes: string;
}

const requiredFlags = ["data", "shapes"] as const;

export function parseArgs(argv: string[]): IFlags {
  const values = new Map<string, string>();
  for (let i = 0; i < argv.length; i += 2) {
    const arg = argv[i];
    if (!arg.startsWith("--")) {
      throw new Error(`Unexpected argument: ${arg}`);
    }
    const value = argv[i + 1];
    if (value === undefined) {
      throw new Error(`Missing value for flag: --${arg.slice(2)}`);
    }
    values.set(arg.slice(2), value);
  }
  const missing = requiredFlags.filter((name) => !values.has(name));
  if (missing.length > 0) {
    throw new Error(`Missing required flags: ${missing.map((name) => `--${name}`).join(", ")}`);
  }
  return {
    data: resolve(values.get("data") as string),
    shapes: resolve(values.get("shapes") as string),
  };
}

function formatEntry(entry: ShaclValidationEntry): Record<string, unknown> {
  const record: Record<string, unknown> = {
    focusNode: entry.focusNode,
    constraintComponent: entry.constraintComponent,
    severity: entry.severity,
  };
  if (entry.path !== null) {
    record.path = entry.path;
  }
  if (entry.value !== null) {
    record.value = entry.value;
  }
  record.messages = entry.messages.map((message) => message.text);
  return record;
}

export class Validate {
  public readonly flags: IFlags;

  constructor(flags: IFlags) {
    this.flags = flags;
  }

  public async run(): Promise<void> {
    const dataContent = await readFile(this.flags.data, { encoding: "utf-8" });
    const shapesContent = await readFile(this.flags.shapes, { encoding: "utf-8" });
    let report: ShaclValidationReport;
    try {
      report = validateShacl(dataContent, shapesContent);
    } catch (ex) {
      throw new Error(
        `Failed to validate <${this.flags.data}> against <${this.flags.shapes}>: ${ex}`,
      );
    }
    if (!report.conforms) {
      const violations = report.entries.map((entry) => formatEntry(entry));
      throw new Error(
        `Validation of <${this.flags.data}> failed with ${violations.length} violation(s)`,
        { cause: JSON.stringify(violations, null, 2) },
      );
    }
  }
}

export async function main(argv: string[]): Promise<void> {
  await new Validate(parseArgs(argv)).run();
}

const invokedDirectly = import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  try {
    await main(process.argv.slice(2));
  } catch (ex: unknown) {
    console.error(`${(ex as Error).message}\n${(ex as Error).cause}`);
    process.exitCode = 1;
  }
}
