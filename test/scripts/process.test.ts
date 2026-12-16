import type { IFlags } from "../../scripts/process.ts";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { literal, namedNode, quad, Store } from "oxigraph";

type IProcessModule = typeof import("../../scripts/process.ts");

let processModule: IProcessModule;

beforeAll(async () => {
  // Import the module in-process (not as a CLI), so `invokedDirectly` is false.
  processModule = await import("../../scripts/process.ts");
});

/** Create a Process instance with the given flag overrides. */
function createProcess(overrides: Partial<IFlags> = {}) {
  return new processModule.Process({
    data: ".",
    queries: ".",
    base: "",
    output: "",
    ...overrides,
  });
}

let tmp: string;

beforeEach(async () => {
  tmp = await mkdtemp(join(tmpdir(), "process-test-"));
});

afterEach(async () => {
  vi.restoreAllMocks();
  await rm(tmp, { recursive: true, force: true });
});

/** Run the compiled script directly as a subprocess and resolve with its result. */
function runScript(args: string[]) {
  return new Promise<{ code: number; stderr: string }>((resolve) => {
    const child = spawn(process.execPath, [join("scripts", "process.ts"), ...args], {
      stdio: ["ignore", "ignore", "pipe"],
    });
    let stderr = "";
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.on("close", (code) => resolve({ code: code ?? 0, stderr }));
  });
}

describe("src/process.ts", () => {
  describe("parseArgs", () => {
    it("parses the required flags into an object", () => {
      const flags = processModule.parseArgs([
        "--data",
        "./data",
        "--queries",
        "./queries",
        "--base",
        "https://idsm.example/templates/",
        "--output",
        "./output.ttl",
      ]);
      expect(flags).toEqual({
        data: "./data",
        queries: "./queries",
        base: "https://idsm.example/templates/",
        output: "./output.ttl",
      });
    });

    it("parses the optional include flag when provided and leaves it undefined otherwise", () => {
      const withInclude = processModule.parseArgs([
        "--data",
        "./data",
        "--queries",
        "./queries",
        "--base",
        "https://idsm.example/templates/",
        "--output",
        "./output.ttl",
        "--include",
        "^wikidata/",
      ]);
      expect(withInclude.include).toBe("^wikidata/");

      const withoutInclude = processModule.parseArgs([
        "--data",
        "./data",
        "--queries",
        "./queries",
        "--base",
        "https://idsm.example/templates/",
        "--output",
        "./output.ttl",
      ]);
      expect(withoutInclude.include).toBeUndefined();
    });

    it("throws for an argument that does not start with --", () => {
      expect(() => processModule.parseArgs(["not-a-flag"])).toThrow(
        "Unexpected argument: not-a-flag",
      );
    });

    it("throws when a flag has no value", () => {
      expect(() => processModule.parseArgs(["--data"])).toThrow("Missing value for flag: --data");
    });

    it("throws when a required flag is missing", () => {
      expect(() =>
        processModule.parseArgs([
          "--queries",
          "./queries",
          "--base",
          "https://example.com/",
          "--output",
          "./out.ttl",
        ]),
      ).toThrow("Missing required flags: --data");
    });
  });

  describe("resolveFileFormat", () => {
    it.each([
      ["file.jsonld", "application/ld+json"],
      ["file.nq", "application/n-quads"],
      ["file.nt", "application/n-triples"],
      ["file.rdf", "application/rdf+xml"],
      ["file.trig", "application/trig"],
      ["file.ttl", "text/turtle"],
    ])("resolves %s to %s", (path, format) => {
      expect(processModule.Process.resolveFileFormat(path)).toBe(format);
    });

    it("throws for an unsupported file extension", () => {
      expect(() => processModule.Process.resolveFileFormat("file.txt")).toThrow(
        "Failed to determine file format of file.txt",
      );
    });
  });

  describe("inlineReferencedTextFiles", () => {
    it("replaces file:// NamedNode objects with the read file content as a literal", async () => {
      const templatePath = join(tmp, "data.ttl");
      await mkdir(join(tmp, "inline"), { recursive: true });
      await writeFile(join(tmp, "inline", "Literal.eta"), "<html>inlined content</html>", {
        encoding: "utf-8",
      });

      const store = new Store();
      const subject = namedNode("https://example.com/template");
      // A quad whose object is a file:// reference – should be inlined.
      store.add(
        quad(
          subject,
          namedNode("https://schema.org/text"),
          namedNode("file://./inline/Literal.eta"),
        ),
      );
      // A quad whose object is a regular IRI – should be left alone.
      store.add(
        quad(
          namedNode("https://example.com/other"),
          namedNode("https://schema.org/name"),
          namedNode("https://example.com/ref"),
        ),
      );

      await processModule.Process.inlineReferencedTextFiles(templatePath, store);

      const quads = Array.from(store.match());
      expect(quads).toHaveLength(2);
      const replaced = quads.find((q) => q.predicate.value === "https://schema.org/text")!;
      expect(replaced.object.termType).toBe("Literal");
      expect(replaced.object.value).toBe("<html>inlined content</html>");

      const untouched = quads.find((q) => q.predicate.value === "https://schema.org/name")!;
      expect(untouched.object.value).toBe("https://example.com/ref");
    });
  });

  describe("loadRdfData", () => {
    it("loads supported RDF files into the store and skips unsupported extensions", async () => {
      const dataPath = join(tmp, "data");
      await mkdir(dataPath, { recursive: true });
      await writeFile(
        join(dataPath, "index.ttl"),
        "@prefix ex: <https://example.com/> .\nex:s a ex:T .",
        { encoding: "utf-8" },
      );
      await writeFile(join(dataPath, "notes.txt"), "not RDF", { encoding: "utf-8" });

      const store = await createProcess().loadRdfData(dataPath, "https://example.com/base/");

      const quads = Array.from(store.match());
      expect(quads).toHaveLength(1);
      expect(quads[0].subject.value).toBe("https://example.com/s");
    });

    it("loads only data files whose path matches the include pattern", async () => {
      const dataPath = join(tmp, "data");
      await mkdir(join(dataPath, "wikidata"), { recursive: true });
      await writeFile(
        join(dataPath, "wikidata", "index.ttl"),
        "@prefix ex: <https://example.com/> .\nex:s a ex:T .",
        { encoding: "utf-8" },
      );
      await mkdir(join(dataPath, "pubchem"), { recursive: true });
      await writeFile(
        join(dataPath, "pubchem", "index.ttl"),
        "@prefix ex: <https://example.com/> .\nex:s2 a ex:T2 .",
        { encoding: "utf-8" },
      );

      const process = new processModule.Process({
        data: ".",
        queries: ".",
        base: "",
        output: "",
        include: "^wikidata/",
      });
      const store = await process.loadRdfData(dataPath, "https://example.com/base/");

      const quads = Array.from(store.match());
      expect(quads).toHaveLength(1);
      expect(quads[0].subject.value).toBe("https://example.com/s");
    });

    it("throws when a file fails to parse", async () => {
      const dataPath = join(tmp, "data");
      await mkdir(dataPath, { recursive: true });
      await writeFile(join(dataPath, "broken.ttl"), "this is not valid turtle @@@", {
        encoding: "utf-8",
      });

      await expect(createProcess().loadRdfData(dataPath, "https://example.com/")).rejects.toThrow(
        "Failed to parse",
      );
    });
  });

  describe("serializeRdfData", () => {
    it("dumps the store and writes the serialized content to the output file", async () => {
      const outputPath = join(tmp, "output.ttl");
      const store = new Store();
      store.add(
        quad(
          namedNode("https://example.com/s"),
          namedNode("https://schema.org/name"),
          namedNode("https://example.com/n"),
        ),
      );

      await createProcess().serializeRdfData(outputPath, store);

      const content = await readFile(outputPath, { encoding: "utf-8" });
      expect(content).toContain("https://example.com/s");
      expect(content).toContain("https://schema.org/name");
    });

    it("creates the destination directory when it does not exist yet", async () => {
      const outputPath = join(tmp, "nested", "dir", "output.ttl");
      const store = new Store();
      store.add(
        quad(
          namedNode("https://example.com/s"),
          namedNode("https://schema.org/name"),
          literal("value"),
        ),
      );

      await createProcess().serializeRdfData(outputPath, store);

      const content = await readFile(outputPath, { encoding: "utf-8" });
      expect(content).toContain("https://example.com/s");
    });
  });

  describe("applyUpdateQueries", () => {
    it("applies SPARQL update queries from .rq files and skips other extensions", async () => {
      const queriesPath = join(tmp, "queries");
      await mkdir(queriesPath, { recursive: true });
      await writeFile(
        join(queriesPath, "10-update.rq"),
        `PREFIX ex: <https://example.com/>
INSERT { ex:s a ex:T } WHERE {};`,
        { encoding: "utf-8" },
      );
      await writeFile(join(queriesPath, "readme.md"), "not a query", { encoding: "utf-8" });

      const store = new Store();
      await createProcess().applyUpdateQueries(queriesPath, store);

      const quads = Array.from(store.match());
      expect(quads).toHaveLength(1);
      expect(quads[0].subject.value).toBe("https://example.com/s");
    });

    it("throws when a query fails to apply", async () => {
      const queriesPath = join(tmp, "queries");
      await mkdir(queriesPath, { recursive: true });
      await writeFile(join(queriesPath, "broken.rq"), "not a valid SPARQL update @@@", {
        encoding: "utf-8",
      });

      await expect(createProcess().applyUpdateQueries(queriesPath, new Store())).rejects.toThrow(
        "Failed to apply",
      );
    });
  });

  describe("run", () => {
    it("orchestrates load, apply, and serialize with the parsed flags", async () => {
      const store = new Store();
      const process = createProcess({
        data: "./data",
        queries: "./queries",
        base: "https://idsm.example/templates/",
        output: "./output.ttl",
      });
      const loadSpy = vi.spyOn(process, "loadRdfData").mockResolvedValue(store);
      const applySpy = vi.spyOn(process, "applyUpdateQueries").mockResolvedValue(undefined);
      const serializeSpy = vi.spyOn(process, "serializeRdfData").mockResolvedValue(undefined);

      await process.run();

      expect(loadSpy).toHaveBeenCalledWith("./data", "https://idsm.example/templates/");
      expect(applySpy).toHaveBeenCalledWith("./queries", store);
      expect(serializeSpy).toHaveBeenCalledWith("./output.ttl", store);
      // Verify call order: load → apply → serialize.
      const calls = [loadSpy, applySpy, serializeSpy].map((s) => s.mock.invocationCallOrder![0]);
      expect(calls[0]).toBeLessThan(calls[1]);
      expect(calls[1]).toBeLessThan(calls[2]);
    });
  });

  describe("main", () => {
    it("runs the full pipeline for valid arguments", async () => {
      const dataPath = join(tmp, "data");
      await mkdir(dataPath, { recursive: true });
      await writeFile(
        join(dataPath, "index.ttl"),
        "@prefix ex: <https://example.com/> .\nex:s a ex:T .",
        { encoding: "utf-8" },
      );
      const queriesPath = join(tmp, "queries");
      await mkdir(queriesPath, { recursive: true });
      await writeFile(join(queriesPath, "empty.sparql"), "", { encoding: "utf-8" });
      const outputPath = join(tmp, "output.ttl");

      await processModule.main([
        "--data",
        dataPath,
        "--queries",
        queriesPath,
        "--base",
        "https://example.com/",
        "--output",
        outputPath,
      ]);

      const content = await readFile(outputPath, { encoding: "utf-8" });
      expect(content).toContain("https://example.com/s");
    });

    it("throws when the arguments are invalid", async () => {
      await expect(processModule.main(["--data"])).rejects.toThrow(
        "Missing value for flag: --data",
      );
    });
  });

  describe("command line entry point", () => {
    it("processes the templates and exits with code 0", async () => {
      const dataPath = join(tmp, "data");
      await mkdir(dataPath, { recursive: true });
      await writeFile(
        join(dataPath, "index.ttl"),
        "@prefix ex: <https://example.com/> .\nex:s a ex:T .",
        { encoding: "utf-8" },
      );
      const queriesPath = join(tmp, "queries");
      await mkdir(queriesPath, { recursive: true });
      const outputPath = join(tmp, "output.ttl");

      const result = await runScript([
        "--data",
        dataPath,
        "--queries",
        queriesPath,
        "--base",
        "https://example.com/",
        "--output",
        outputPath,
      ]);

      expect(result.code).toBe(0);
      const content = await readFile(outputPath, { encoding: "utf-8" });
      expect(content).toContain("https://example.com/s");
    });

    it("reports errors on stderr and exits with a non-zero code", async () => {
      const result = await runScript(["--data"]);

      expect(result.code).toBe(1);
      expect(result.stderr).toContain("Missing value for flag: --data");
    });
  });

  describe("direct invocation guard", () => {
    let savedArgv: string[];

    beforeEach(() => {
      savedArgv = process.argv;
    });

    afterEach(() => {
      process.exitCode = 0;
      vi.resetModules();
    });

    it("runs main with the CLI arguments when invoked directly", async () => {
      const dataPath = join(tmp, "data");
      await mkdir(dataPath, { recursive: true });
      await writeFile(
        join(dataPath, "index.ttl"),
        "@prefix ex: <https://example.com/> .\nex:s a ex:T .",
        { encoding: "utf-8" },
      );
      const queriesPath = join(tmp, "queries");
      await mkdir(queriesPath, { recursive: true });
      const outputPath = join(tmp, "output.ttl");

      // Make the module believe it was launched as `node scripts/process.ts ...`.
      process.argv = [
        process.execPath,
        join("scripts", "process.ts"),
        "--data",
        dataPath,
        "--queries",
        queriesPath,
        "--base",
        "https://example.com/",
        "--output",
        outputPath,
      ];
      vi.resetModules();
      try {
        await import("../../scripts/process.ts");
      } finally {
        process.argv = savedArgv;
      }

      const content = await readFile(outputPath, { encoding: "utf-8" });
      expect(content).toContain("https://example.com/s");
    });

    it("reports failures on stderr and sets a non-zero exit code", async () => {
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
      process.argv = [process.execPath, join("scripts", "process.ts"), "--data"];
      vi.resetModules();
      try {
        await import("../../scripts/process.ts");
      } finally {
        process.argv = savedArgv;
      }

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining("Missing value for flag: --data"),
      );
      expect(process.exitCode).toBe(1);
    });
  });
});
