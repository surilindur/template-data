import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Store, namedNode, quad } from "oxigraph";
import Process from "../../src/process.ts";

/**
 * Create a minimal oclif config that satisfies the interface needed by
 * the Command constructor and parse method.
 */
function createConfig() {
  return {
    bin: "templates",
    runHook: vi.fn(async () => ({ successes: [] })),
  } as unknown as import("@oclif/core").Config;
}

/** Create a Process instance with the given argv. */
function createCommand(argv: string[] = []) {
  return new Process(argv, createConfig());
}

let tmp: string;

beforeEach(async () => {
  tmp = await mkdtemp(join(tmpdir(), "process-test-"));
});

afterEach(async () => {
  vi.restoreAllMocks();
  await rm(tmp, { recursive: true, force: true });
});

describe("src/process.ts", () => {
  describe("resolveFileFormat", () => {
    it.each([
      ["file.jsonld", "application/ld+json"],
      ["file.nq", "application/n-quads"],
      ["file.nt", "application/n-triples"],
      ["file.rdf", "application/rdf+xml"],
      ["file.trig", "application/trig"],
      ["file.ttl", "text/turtle"],
    ])("resolves %s to %s", (path, format) => {
      expect(Process.resolveFileFormat(path)).toBe(format);
    });

    it("throws for an unsupported file extension", () => {
      expect(() => Process.resolveFileFormat("file.txt")).toThrow(
        "Failed to determine file format of file.txt",
      );
    });
  });

  describe("inlineReferencedTextFiles", () => {
    it("replaces file:// NamedNode objects with the read file content as a literal", async () => {
      const templatePath = join(tmp, "data.ttl");
      await mkdir(join(tmp, "inline"), { recursive: true });
      await writeFile(
        join(tmp, "inline", "Literal.eta"),
        "<html>inlined content</html>",
        { encoding: "utf-8" },
      );

      const store = new Store();
      const subject = namedNode("https://example.com/template");
      // A quad whose object is a file:// reference – should be inlined.
      store.add(quad(subject, namedNode("https://schema.org/text"), namedNode("file://./inline/Literal.eta")));
      // A quad whose object is a regular IRI – should be left alone.
      store.add(
        quad(
          namedNode("https://example.com/other"),
          namedNode("https://schema.org/name"),
          namedNode("https://example.com/ref"),
        ),
      );

      await Process.inlineReferencedTextFiles(templatePath, store);

      const inlined = [...store.match()];
      expect(inlined).toHaveLength(2);
      const replaced = inlined.find((q) => q.predicate.value === "https://schema.org/text")!;
      expect(replaced.object.termType).toBe("Literal");
      expect(replaced.object.value).toBe("<html>inlined content</html>");

      const untouched = inlined.find((q) => q.predicate.value === "https://schema.org/name")!;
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

      const cmd = createCommand();
      const store = await cmd.loadRdfData(dataPath, "https://example.com/base/");

      const quads = Array.from(store.match());
      expect(quads).toHaveLength(1);
      expect(quads[0].subject.value).toBe("https://example.com/s");
    });

    it("reports an error when a file fails to parse", async () => {
      const dataPath = join(tmp, "data");
      await mkdir(dataPath, { recursive: true });
      await writeFile(join(dataPath, "broken.ttl"), "this is not valid turtle @@@", {
        encoding: "utf-8",
      });

      const cmd = createCommand();
      await expect(cmd.loadRdfData(dataPath, "https://example.com/")).rejects.toThrow(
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

      const cmd = createCommand();
      await cmd.serializeRdfData(outputPath, store);

      const content = await readFile(outputPath, { encoding: "utf-8" });
      expect(content).toContain("https://example.com/s");
      expect(content).toContain("https://schema.org/name");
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
      const cmd = createCommand();
      await cmd.applyUpdateQueries(queriesPath, store);

      const quads = Array.from(store.match());
      expect(quads).toHaveLength(1);
      expect(quads[0].subject.value).toBe("https://example.com/s");
    });

    it("reports an error when a query fails to apply", async () => {
      const queriesPath = join(tmp, "queries");
      await mkdir(queriesPath, { recursive: true });
      await writeFile(join(queriesPath, "broken.rq"), "not a valid SPARQL update @@@", {
        encoding: "utf-8",
      });

      const cmd = createCommand();
      await expect(cmd.applyUpdateQueries(queriesPath, new Store())).rejects.toThrow(
        "Failed to apply",
      );
    });
  });

  describe("run", () => {
    it("orchestrates load, apply, and serialize with the parsed flags", async () => {
      const store = new Store();
      const loadSpy = vi.spyOn(Process.prototype, "loadRdfData").mockResolvedValue(store);
      const applySpy = vi
        .spyOn(Process.prototype, "applyUpdateQueries")
        .mockResolvedValue(undefined);
      const serializeSpy = vi
        .spyOn(Process.prototype, "serializeRdfData")
        .mockResolvedValue(undefined);

      const cmd = createCommand([
        "--data", "./data",
        "--queries", "./queries",
        "--base", "https://idsm.example/templates/",
        "--output", "./output.ttl",
      ]);
      await cmd.run();

      expect(loadSpy).toHaveBeenCalledWith("./data", "https://idsm.example/templates/");
      expect(applySpy).toHaveBeenCalledWith("./queries", store);
      expect(serializeSpy).toHaveBeenCalledWith("./output.ttl", store);
      // Verify call order: load → apply → serialize.
      const calls = [loadSpy, applySpy, serializeSpy].map((s) => s.mock.invocationCallOrder![0]);
      expect(calls[0]).toBeLessThan(calls[1]);
      expect(calls[1]).toBeLessThan(calls[2]);
    });
  });
});
