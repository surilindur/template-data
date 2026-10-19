import { Command, Flags } from "@oclif/core";
import { Store, namedNode, quad, literal, defaultGraph } from "oxigraph";
import { pathToFileURL } from "node:url";
import { join, resolve, dirname, extname } from "node:path";
import { readdir, readFile, writeFile } from "node:fs/promises";

class Process extends Command {
  static override description =
    "Load data from the specified path, process it with the specified queries, and serialize it into the specified file";

  static override examples = [
    "<%= config.bin %> <%= command.id %> --data ./data --queries ./queries --base-iri https://idsm.example/templates/ --output ./output.ttl",
  ];

  static override flags = {
    data: Flags.string({ description: "path containing RDF data", required: true }),
    queries: Flags.string({ description: "path containing SPARQL queries", required: true }),
    base: Flags.string({
      description: "base IRI used as the graph and parse base for the loaded data",
      required: true,
    }),
    output: Flags.string({ description: "path to serialize the output into", required: true }),
  };

  public static readonly supportedRdfFileFormats = {
    "application/ld+json": ".jsonld",
    "application/n-quads": ".nq",
    "application/n-triples": ".nt",
    "application/rdf+xml": ".rdf",
    "application/trig": ".trig",
    "text/turtle": ".ttl",
  };

  public static readonly supportedRdfFileExtensions = new Set<string>(
    Object.values(Process.supportedRdfFileFormats),
  );

  public static readonly supportedQueryFileExtensions = new Set<string>([".rq", ".sparql"]);

  public async run(): Promise<void> {
    const { flags } = await this.parse(Process);
    const store = await Process.loadRdfData(flags.data, flags.base);
    await Process.applyUpdateQueries(flags.queries, store);
    await Process.serializeRdfData(flags.output, store);
  }

  public static async loadRdfData(path: string, baseIri: string): Promise<Store> {
    const store = new Store();
    for (const fp of await readdir(path, { recursive: true, encoding: "utf-8" })) {
      const fileExtension = extname(fp);
      if (Process.supportedRdfFileExtensions.has(fileExtension)) {
        const fullPath = resolve(join(path, fp));
        const fullPathIri = pathToFileURL(fullPath);
        try {
          const fileFormat = Process.resolveFileFormat(fullPath);
          const mappedBaseIri = new URL(
            fp.replace(fileExtension, "").replace(/index$/u, ""),
            baseIri,
          ).href;
          console.debug(`Parsing <${fullPathIri}> as <${mappedBaseIri}>`);
          const fileContent = await readFile(fullPath, { encoding: "utf-8", flag: "r" });
          store.load(fileContent, {
            format: fileFormat,
            base_iri: namedNode(mappedBaseIri),
            to_graph_name: defaultGraph(),
          });
          await Process.inlineReferencedTextFiles(fullPath, store);
        } catch (ex: unknown) {
          console.error(`Failed to parse <${fullPathIri}>:`, ex);
        }
      }
    }
    return store;
  }

  public static async serializeRdfData(path: string, store: Store): Promise<void> {
    const fullPath = resolve(path);
    const fullPathIri = pathToFileURL(fullPath);
    const fileFormat = Process.resolveFileFormat(fullPath);
    const fileContent = store.dump({
      format: fileFormat,
      from_graph_name: defaultGraph(),
    });
    console.debug(`Serializing <${fullPathIri}>`);
    await writeFile(fullPath, fileContent, { encoding: "utf-8", flag: "w" });
  }

  public static async inlineReferencedTextFiles(path: string, store: Store): Promise<void> {
    for (const q of store.match()) {
      if (q.object.termType === "NamedNode" && q.object.value.startsWith("file://")) {
        const filePath = resolve(join(dirname(path), q.object.value.replace(/^file:\/\//, "")));
        const fileContent = await readFile(filePath, { encoding: "utf-8", flag: "r" });
        const replacement = quad(q.subject, q.predicate, literal(fileContent), q.graph);
        store.delete(q);
        store.add(replacement);
      }
    }
  }

  public static async applyUpdateQueries(path: string, store: Store): Promise<void> {
    for (const fp of await readdir(path, { recursive: true, encoding: "utf-8" })) {
      const fileExtension = extname(fp);
      if (Process.supportedQueryFileExtensions.has(fileExtension)) {
        const fullPath = resolve(join(path, fp));
        const fullPathIri = pathToFileURL(fullPath);
        try {
          console.debug(`Applying <${fullPathIri}>`);
          const fileContent = await readFile(fullPath, { encoding: "utf-8", flag: "r" });
          store.update(fileContent);
        } catch (ex: unknown) {
          console.error(`Failed to apply <${fullPathIri}>:`, ex);
        }
      }
    }
  }

  public static resolveFileFormat(path: string): keyof typeof Process.supportedRdfFileFormats {
    for (const [fileFormat, fileExtension] of Object.entries(Process.supportedRdfFileFormats)) {
      if (path.endsWith(fileExtension)) {
        return fileFormat as keyof typeof Process.supportedRdfFileFormats;
      }
    }
    throw new Error(`Failed to determine file format of ${path}`);
  }
}

export default Process;
