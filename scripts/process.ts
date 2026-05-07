#!/usr/bin/env node

import { Store, namedNode, quad, literal, defaultGraph } from "oxigraph";
import { pathToFileURL } from "node:url";
import { join, resolve, dirname, extname } from "node:path";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";

export interface IFlags {
  data: string;
  queries: string;
  base: string;
  output: string;
  include?: string;
}

const supportedRdfFileFormats = {
  "application/ld+json": ".jsonld",
  "application/n-quads": ".nq",
  "application/n-triples": ".nt",
  "application/rdf+xml": ".rdf",
  "application/trig": ".trig",
  "text/turtle": ".ttl",
};

const supportedRdfFileExtensions = new Set<string>(Object.values(supportedRdfFileFormats));

const supportedQueryFileExtensions = new Set<string>([".rq", ".sparql"]);

const requiredFlags = ["data", "queries", "base", "output"] as const;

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
  const [data, queries, base, output] = requiredFlags.map((name) => values.get(name) as string);
  return { data, queries, base, output, include: values.get("include") };
}

export class Process {
  public readonly flags: IFlags;

  constructor(flags: IFlags) {
    this.flags = flags;
  }

  public async run(): Promise<void> {
    const store = await this.loadRdfData(this.flags.data, this.flags.base);
    await this.applyUpdateQueries(this.flags.queries, store);
    await this.serializeRdfData(this.flags.output, store);
  }

  public async loadRdfData(path: string, baseIri: string): Promise<Store> {
    const store = new Store();
    const includePattern = this.flags.include !== undefined ? new RegExp(this.flags.include) : null;
    for (const fp of await readdir(path, { recursive: true, encoding: "utf-8" })) {
      const fileExtension = extname(fp);
      if (supportedRdfFileExtensions.has(fileExtension)) {
        if (includePattern !== null && !includePattern.test(fp)) {
          continue;
        }
        const fullPath = resolve(join(path, fp));
        const fullPathIri = pathToFileURL(fullPath);
        try {
          const fileFormat = Process.resolveFileFormat(fullPath);
          const mappedBaseIri = new URL(
            fp.replace(fileExtension, "").replace(/\/index$/u, ""),
            baseIri,
          ).href;
          const fileContent = await readFile(fullPath, { encoding: "utf-8", flag: "r" });
          store.load(fileContent, {
            format: fileFormat,
            base_iri: namedNode(mappedBaseIri),
            to_graph_name: defaultGraph(),
          });
          await Process.inlineReferencedTextFiles(fullPath, store);
        } catch (ex) {
          throw new Error(`Failed to parse <${fullPathIri}>: ${ex}`);
        }
      }
    }
    return store;
  }

  public async serializeRdfData(path: string, store: Store): Promise<void> {
    const fullPath = resolve(path);
    const fileFormat = Process.resolveFileFormat(fullPath);
    const fileContent = store.dump({
      format: fileFormat,
      from_graph_name: defaultGraph(),
    });
    await mkdir(dirname(fullPath), { recursive: true });
    await writeFile(fullPath, fileContent, { encoding: "utf-8", flag: "w" });
  }

  public static async inlineReferencedTextFiles(path: string, store: Store): Promise<void> {
    for (const q of store.match()) {
      if (q.object.termType === "NamedNode" && q.object.value.startsWith("file://")) {
        const filePath = resolve(join(dirname(path), q.object.value.replace(/^file:\/\//u, "")));
        const fileContent = await readFile(filePath, { encoding: "utf-8", flag: "r" });
        const replacement = quad(q.subject, q.predicate, literal(fileContent), q.graph);
        store.delete(q);
        store.add(replacement);
      }
    }
  }

  public async applyUpdateQueries(path: string, store: Store): Promise<void> {
    for (const fp of await readdir(path, { recursive: true, encoding: "utf-8" })) {
      const fileExtension = extname(fp);
      if (supportedQueryFileExtensions.has(fileExtension)) {
        const fullPath = resolve(join(path, fp));
        const fullPathIri = pathToFileURL(fullPath);
        try {
          const fileContent = await readFile(fullPath, { encoding: "utf-8", flag: "r" });
          store.update(fileContent);
        } catch (ex) {
          throw new Error(`Failed to apply <${fullPathIri}>: ${ex}`);
        }
      }
    }
  }

  public static resolveFileFormat(path: string): keyof typeof supportedRdfFileFormats {
    for (const [fileFormat, fileExtension] of Object.entries(supportedRdfFileFormats)) {
      if (path.endsWith(fileExtension)) {
        return fileFormat as keyof typeof supportedRdfFileFormats;
      }
    }
    throw new Error(`Failed to determine file format of ${path}`);
  }
}

export async function main(argv: string[]): Promise<void> {
  await new Process(parseArgs(argv)).run();
}

const invokedDirectly = import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  try {
    await main(process.argv.slice(2));
  } catch (ex) {
    console.error(`${ex}`);
    process.exitCode = 1;
  }
}
