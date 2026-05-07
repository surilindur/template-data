import type { IFlags } from "../../scripts/validate.ts";
import * as rudof from "@rudof/rudof";
import type { ShaclValidationReport } from "@rudof/rudof";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

type IValidateModule = typeof import("../../scripts/validate.ts");

// Mock the WASM-backed library so tests can spy on `validateShacl`;
// ESM exports are not directly spyable.
vi.mock("@rudof/rudof", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@rudof/rudof")>()),
  validateShacl: vi.fn(),
}));

let validateModule: IValidateModule;

beforeAll(async () => {
  // Import the module in-process (not as a CLI), so `invokedDirectly` is false.
  validateModule = await import("../../scripts/validate.ts");
});

/** Create a Validate instance with the given flag overrides. */
function createValidate(overrides: Partial<IFlags> = {}) {
  return new validateModule.Validate({
    data: "data.ttl",
    shapes: "shapes.ttl",
    ...overrides,
  });
}

const conformantReport: ShaclValidationReport = {
  conforms: true,
  entries: [],
  violations: [],
};

let tmp: string;

beforeEach(async () => {
  tmp = await mkdtemp(join(tmpdir(), "validate-test-"));
});

afterEach(async () => {
  vi.restoreAllMocks();
  await rm(tmp, { recursive: true, force: true });
});

/** Run the script directly as a subprocess and resolve with its result. */
function runScript(args: string[]) {
  return new Promise<{ code: number; stderr: string }>((resolve) => {
    const child = spawn(process.execPath, [join("scripts", "validate.ts"), ...args], {
      stdio: ["ignore", "ignore", "pipe"],
    });
    let stderr = "";
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.on("close", (code) => resolve({ code: code ?? 0, stderr }));
  });
}

describe("src/validate.ts", () => {
  describe("parseArgs", () => {
    it("parses the named flags into resolved paths", () => {
      const flags = validateModule.parseArgs(["--data", "./data.ttl", "--shapes", "./shapes.ttl"]);
      expect(flags).toEqual({ data: resolve("./data.ttl"), shapes: resolve("./shapes.ttl") });
    });

    it("throws when no arguments are provided", () => {
      expect(() => validateModule.parseArgs([])).toThrow(
        "Missing required flags: --data, --shapes",
      );
    });

    it("throws when a flag is missing its value", () => {
      expect(() => validateModule.parseArgs(["--data", "./data.ttl", "--shapes"])).toThrow(
        "Missing value for flag: --shapes",
      );
    });

    it("throws on unexpected positional arguments", () => {
      expect(() => validateModule.parseArgs(["./data.ttl", "./shapes.ttl"])).toThrow(
        "Unexpected argument: ./data.ttl",
      );
    });
  });

  describe("run", () => {
    it("reads both files and completes when the report conforms", async () => {
      const dataPath = join(tmp, "data.ttl");
      const shapesPath = join(tmp, "shapes.ttl");
      await writeFile(dataPath, "", { encoding: "utf-8" });
      await writeFile(shapesPath, "", { encoding: "utf-8" });

      const validateSpy = vi.spyOn(rudof, "validateShacl").mockReturnValue(conformantReport);
      await createValidate({ data: dataPath, shapes: shapesPath }).run();

      expect(validateSpy).toHaveBeenCalledTimes(1);
      expect(validateSpy.mock.calls[0]?.[0]).toBe("");
    });

    it("throws with the formatted violations when the report does not conform", async () => {
      const dataPath = join(tmp, "data.ttl");
      const shapesPath = join(tmp, "shapes.ttl");
      await writeFile(dataPath, "", { encoding: "utf-8" });
      await writeFile(shapesPath, "", { encoding: "utf-8" });

      const validateSpy = vi.spyOn(rudof, "validateShacl").mockReturnValue({
        conforms: false,
        entries: [
          {
            focusNode: "https://example.com/s",
            path: null,
            value: '"abc"',
            sourceShape: null,
            constraintComponent: "http://www.w3.org/ns/shacl#DatatypeConstraintComponent",
            severity: "Violation",
            messages: [{ text: "Expected Datatype: xsd:integer", lang: null }],
          },
          {
            focusNode: "https://example.com/t",
            path: "https://example.com/p",
            value: null,
            sourceShape: null,
            constraintComponent: "http://www.w3.org/ns/shacl#MinCountConstraintComponent",
            severity: "Warning",
            messages: [],
          },
        ],
        violations: [],
      });

      const runPromise = createValidate({ data: dataPath, shapes: shapesPath }).run();
      await expect(runPromise).rejects.toThrow(
        `Validation of <${dataPath}> failed with 2 violation(s)`,
      );

      // The formatted violations are attached to the error as its cause.
      const rejected = await runPromise.then(
        () => {
          throw new Error("Expected the validation to reject.");
        },
        (ex: unknown) => ex,
      );
      expect(JSON.parse((rejected as Error).cause as string)).toEqual([
        {
          focusNode: "https://example.com/s",
          constraintComponent: "http://www.w3.org/ns/shacl#DatatypeConstraintComponent",
          severity: "Violation",
          value: '"abc"',
          messages: ["Expected Datatype: xsd:integer"],
        },
        {
          focusNode: "https://example.com/t",
          constraintComponent: "http://www.w3.org/ns/shacl#MinCountConstraintComponent",
          severity: "Warning",
          path: "https://example.com/p",
          messages: [],
        },
      ]);
      expect(validateSpy).toHaveBeenCalledTimes(1);
    });

    it("throws a wrapped error when validation itself fails", async () => {
      const dataPath = join(tmp, "data.ttl");
      const shapesPath = join(tmp, "shapes.ttl");
      await writeFile(dataPath, "", { encoding: "utf-8" });
      await writeFile(shapesPath, "", { encoding: "utf-8" });

      vi.spyOn(rudof, "validateShacl").mockImplementation(() => {
        throw new Error("Parser error");
      });

      await expect(createValidate({ data: dataPath, shapes: shapesPath }).run()).rejects.toThrow(
        `against <${shapesPath}>: Error: Parser error`,
      );
    });
  });

  describe("main", () => {
    it("validates conformant data without throwing", async () => {
      const dataPath = join(tmp, "data.ttl");
      const shapesPath = join(tmp, "shapes.ttl");
      await writeFile(dataPath, "", { encoding: "utf-8" });
      await writeFile(shapesPath, "", { encoding: "utf-8" });

      vi.spyOn(rudof, "validateShacl").mockReturnValue(conformantReport);

      await validateModule.main(["--data", dataPath, "--shapes", shapesPath]);
    });

    it("throws when the arguments are invalid", async () => {
      await expect(validateModule.main([])).rejects.toThrow("Missing required flags:");
    });
  });

  describe("command line entry point", () => {
    it("validates real data against the real shapes and exits with code 0", async () => {
      const dataPath = join(tmp, "data.nt");
      await writeFile(dataPath, "", { encoding: "utf-8" });

      const result = await runScript(["--data", dataPath, "--shapes", "shapes/template.ttl"]);

      expect(result.code).toBe(0);
      expect(result.stderr).toBe("");
    });

    it("reports errors on stderr and exits with a non-zero code", async () => {
      const result = await runScript([]);

      expect(result.code).toBe(1);
      expect(result.stderr).toContain("Missing required flags: --data, --shapes");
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
      // Use real, valid data and shapes so the import-time run succeeds.
      const dataPath = join(tmp, "data.ttl");
      await writeFile(dataPath, "", { encoding: "utf-8" });

      process.argv = [
        process.execPath,
        join("scripts", "validate.ts"),
        "--data",
        dataPath,
        "--shapes",
        "shapes/template.ttl",
      ];
      vi.resetModules();
      try {
        await import("../../scripts/validate.ts");
      } finally {
        process.argv = savedArgv;
      }

      expect(process.exitCode).not.toBe(1);
    });

    it("reports failures on stderr and sets a non-zero exit code", async () => {
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
      process.argv = [process.execPath, join("scripts", "validate.ts")];
      vi.resetModules();
      try {
        await import("../../scripts/validate.ts");
      } finally {
        process.argv = savedArgv;
      }

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining("Missing required flags: --data, --shapes"),
      );
      expect(process.exitCode).toBe(1);
    });
  });
});
