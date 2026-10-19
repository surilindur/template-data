import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import * as fsPromises from "node:fs/promises";
import * as path from "node:path";
import { Store, namedNode, literal, quad } from "oxigraph";
import Process from "../../src/process.ts";

describe("Process", () => {
  const validTurtle = "@prefix ex: <http://example.org/> . ex:s a ex:C .";

  let tempDir: string;
  let dataDir: string;
  let queriesDir: string;

  beforeEach(async () => {
    // Create real temp directories for filesystem-based tests
    const root = await fsPromises.mkdtemp(path.join(process.cwd(), "tmp-test-"));
    tempDir = root;
    dataDir = path.join(root, "data");
    queriesDir = path.join(root, "queries");
    await fsPromises.mkdir(dataDir, { recursive: true });
    await fsPromises.mkdir(queriesDir, { recursive: true });
    vi.spyOn(console, "debug").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await fsPromises.rm(tempDir, { recursive: true, force: true });
  });

  describe("static properties", () => {
    it("maps MIME types to file extensions in supportedRdfFileFormats", () => {
      expect(Process.supportedRdfFileFormats).toBeInstanceOf(Object);
    });

    it("builds supportedRdfFileExtensions from the format values", () => {
      const expected = new Set(Object.values(Process.supportedRdfFileFormats));
      expect(Process.supportedRdfFileExtensions).toEqual(expected);
    });

    it("defines supportedQueryFileExtensions as .rq and .sparql", () => {
      expect(Process.supportedQueryFileExtensions).toEqual(new Set([".rq", ".sparql"]));
    });
  });

  describe("run()", () => {
    it("loads data, applies queries, and serializes output", async () => {
      const instance = Object.create(Process.prototype) as Process;
      const flags = {
        data: dataDir,
        queries: queriesDir,
        base: "https://base.example/",
        output: path.join(tempDir, "output.ttl"),
      };

      vi.spyOn(instance, "parse").mockResolvedValue({ flags } as any);

      const store = new Store();
      const loadSpy = vi.spyOn(Process, "loadRdfData").mockResolvedValue(store);
      const queriesSpy = vi.spyOn(Process, "applyUpdateQueries").mockResolvedValue(undefined);
      const serializeSpy = vi.spyOn(Process, "serializeRdfData").mockResolvedValue(undefined);

      await instance.run();

      expect(loadSpy).toHaveBeenCalledWith(dataDir, "https://base.example/");
      expect(queriesSpy).toHaveBeenCalledWith(queriesDir, store);
      expect(serializeSpy).toHaveBeenCalledWith(flags.output, store);
    });
  });

  describe("loadRdfData()", () => {
    it("parses supported RDF files into the store", async () => {
      await fsPromises.writeFile(path.join(dataDir, "data.ttl"), validTurtle);

      const store = await Process.loadRdfData(dataDir, "https://base.example/");

      expect([...store.match()].length).toBeGreaterThan(0);
    });

    it("skips files with unsupported extensions", async () => {
      await fsPromises.writeFile(path.join(dataDir, "notes.txt"), "not rdf");

      const store = await Process.loadRdfData(dataDir, "https://base.example/");

      expect([...store.match()].length).toBe(0);
    });

    it("maps base IRI for regular files", async () => {
      const subdir = path.join(dataDir, "subdir");
      await fsPromises.mkdir(subdir, { recursive: true });
      await fsPromises.writeFile(path.join(subdir, "file.ttl"), validTurtle);

      const loadSpy = vi.spyOn(Store.prototype, "load").mockImplementation(() => {});

      await Process.loadRdfData(dataDir, "https://base.example/");

      expect(loadSpy).toHaveBeenCalledWith(
        validTurtle,
        expect.objectContaining({
          format: "text/turtle",
          base_iri: expect.objectContaining({ value: "https://base.example/subdir/file" }),
        }),
      );
    });

    it("maps index files to the base IRI root", async () => {
      await fsPromises.writeFile(path.join(dataDir, "index.ttl"), validTurtle);

      const loadSpy = vi
        .spyOn(Store.prototype, "load")
        .mockImplementation(function (this: Store) {});

      await Process.loadRdfData(dataDir, "https://base.example/");

      expect(loadSpy).toHaveBeenCalledWith(
        validTurtle,
        expect.objectContaining({
          format: "text/turtle",
          base_iri: expect.objectContaining({ value: "https://base.example/" }),
        }),
      );
    });

    it("handles parse errors gracefully and continues", async () => {
      await fsPromises.writeFile(path.join(dataDir, "broken.ttl"), "not valid turtle @@@ {{{");
      await fsPromises.writeFile(path.join(dataDir, "good.ttl"), validTurtle);
      const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      const store = await Process.loadRdfData(dataDir, "https://base.example/");

      expect(errorSpy).toHaveBeenCalledWith(
        expect.stringContaining("Failed to parse"),
        expect.anything(),
      );
      // The good file should still be loaded
      expect([...store.match()].length).toBeGreaterThan(0);
    });
  });

  describe("serializeRdfData()", () => {
    it("serializes the store content to the specified file", async () => {
      const store = new Store();
      store.add(quad(namedNode("http://ex.org/s"), namedNode("http://ex.org/p"), literal("o")));

      const outputPath = path.join(tempDir, "output.ttl");
      const debugSpy = vi.spyOn(console, "debug").mockImplementation(() => {});

      await Process.serializeRdfData(outputPath, store);

      expect(debugSpy).toHaveBeenCalledWith(expect.stringContaining("Serializing"));
      const content = await fsPromises.readFile(outputPath, "utf-8");
      expect(content).toContain("http://ex.org/s");
    });
  });

  describe("inlineReferencedTextFiles()", () => {
    it("replaces file:// NamedNode objects with inlined file content", async () => {
      const store = new Store();
      const subject = namedNode("http://ex.org/s");
      const predicate = namedNode("http://ex.org/hasText");
      // Create a referenced text file in the data directory
      await fsPromises.writeFile(path.join(dataDir, "referenced.txt"), "inlined content");

      // The method resolves file:// values relative to dirname(path),
      // so use a relative filename in the NamedNode
      const fileRef = namedNode("file://referenced.txt");
      store.add(quad(subject, predicate, fileRef));

      const dataFile = path.join(dataDir, "data.ttl");
      await Process.inlineReferencedTextFiles(dataFile, store);

      const quads = [...store.match()];
      expect(quads).toHaveLength(1);
      expect(quads[0].object.termType).toBe("Literal");
      expect(quads[0].object.value).toBe("inlined content");
    });

    it("skips NamedNodes that do not start with file://", async () => {
      const store = new Store();
      const subject = namedNode("http://ex.org/s");
      const predicate = namedNode("http://ex.org/seeAlso");
      const externalRef = namedNode("http://example.com/other");
      store.add(quad(subject, predicate, externalRef));

      await Process.inlineReferencedTextFiles(path.join(dataDir, "data.ttl"), store);

      const quads = [...store.match()];
      expect(quads[0].object.value).toBe("http://example.com/other");
    });

    it("skips non-NamedNode objects", async () => {
      const store = new Store();
      const subject = namedNode("http://ex.org/s");
      const predicate = namedNode("http://ex.org/label");
      const object = literal("file://should-not-match");
      store.add(quad(subject, predicate, object));

      await Process.inlineReferencedTextFiles(path.join(dataDir, "data.ttl"), store);

      const quads = [...store.match()];
      expect(quads[0].object.termType).toBe("Literal");
    });
  });

  describe("applyUpdateQueries()", () => {
    it("applies SPARQL update queries from supported files", async () => {
      const sparqlContent = 'INSERT { <http://ex.org/s> <http://ex.org/p> "o" } WHERE {}';
      await fsPromises.writeFile(path.join(queriesDir, "update.rq"), sparqlContent);
      const debugSpy = vi.spyOn(console, "debug").mockImplementation(() => {});

      const store = new Store();
      await Process.applyUpdateQueries(queriesDir, store);

      expect(debugSpy).toHaveBeenCalledWith(expect.stringContaining("Applying"));
      expect([...store.match()].length).toBeGreaterThan(0);
    });

    it("skips files with unsupported extensions", async () => {
      await fsPromises.writeFile(path.join(queriesDir, "notes.txt"), "not a query");

      const store = new Store();
      await Process.applyUpdateQueries(queriesDir, store);

      expect([...store.match()].length).toBe(0);
    });

    it("handles apply errors gracefully and continues", async () => {
      await fsPromises.writeFile(path.join(queriesDir, "bad.sparql"), "INVALID SPARQL @@@ {{{");
      const goodQuery = 'INSERT { <http://ex.org/s> <http://ex.org/p> "o" } WHERE {}';
      await fsPromises.writeFile(path.join(queriesDir, "good.rq"), goodQuery);
      const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      const store = new Store();
      await Process.applyUpdateQueries(queriesDir, store);

      expect(errorSpy).toHaveBeenCalledWith(
        expect.stringContaining("Failed to apply"),
        expect.anything(),
      );
      // The good query should still be applied
      expect([...store.match()].length).toBeGreaterThan(0);
    });
  });

  describe("resolveFileFormat()", () => {
    it.each(
      Object.entries(Process.supportedRdfFileFormats).map(([mimeType, extension]) => [
        `file${extension}`,
        mimeType,
      ]),
    )("resolves %s to %s", (filename, expectedFormat) => {
      expect(Process.resolveFileFormat(filename)).toBe(expectedFormat);
    });

    it("throws for unknown file extensions", () => {
      expect(() => Process.resolveFileFormat("file.txt")).toThrow(
        "Failed to determine file format of file.txt",
      );
    });
  });
});
