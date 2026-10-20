import { Eta } from "eta";
import { readFile } from "node:fs/promises";
import { vi } from "vitest";

/** Shape of the RDF term object passed into template rendering contexts. */
export interface TermLike {
  termType: string;
  value: string;
  datatype?: TermLike;
  language?: string;
}

/** A cell inside a SPARQL result row, matching how oxigraph terms surface in EJS. */
export type RowCell = { termType: string; value: string };

/** Create a NamedNode-like term (a URI / IRI). */
export function namedTerm(value: string): TermLike {
  return { termType: "NamedNode", value, language: "" };
}

/** Create a Literal-like term carrying an optional datatype. */
export function literalTerm(
  value: string,
  datatypeValue = "http://www.w3.org/2001/XMLSchema#string",
): TermLike {
  return {
    termType: "Literal",
    value,
    language: "",
    datatype: namedTerm(datatypeValue),
  };
}

/** A literal cell for use inside query result rows. */
export function literalCell(value: string): RowCell {
  return { termType: "Literal", value };
}

/** A NamedNode cell for use inside query result rows. */
export function uriCell(value: string): RowCell {
  return { termType: "NamedNode", value };
}

/** The context handed to `Eta` when rendering an inline template. */
export interface RenderContext {
  term: TermLike;
  querySelect: ReturnType<typeof vi.fn>;
  queryAsk: ReturnType<typeof vi.fn>;
}

export interface BuildContextOptions {
  /** The term being rendered (defaults to a generic NamedNode). */
  term?: TermLike;
  /**
   * Rows returned by successive `querySelect` calls, in order. Each entry is the
   * array of rows for one call. Unspecified calls fall back to an empty result.
   */
  selectRows?: Array<Record<string, RowCell>[]>;
  /** Values returned by successive `queryAsk` calls (falls back to `false`). */
  askValues?: boolean[];
}

/**
 * Build a rendering context with mocked `querySelect` / `queryAsk` helpers.
 *
 * Successive calls are supported: provide one entry per expected `querySelect`
 * call and one value per expected `queryAsk` call. Any call beyond the supplied
 * list resolves to an empty result / `false`, so templates that branch on a
 * missing row behave as they would in production.
 */
export function buildContext(options: BuildContextOptions = {}): RenderContext {
  const term = options.term ?? namedTerm("http://example.org/term");

  const querySelect = vi.fn();
  for (const rows of options.selectRows ?? []) {
    querySelect.mockResolvedValueOnce(rows);
  }
  querySelect.mockResolvedValue([]);

  const queryAsk = vi.fn();
  for (const value of options.askValues ?? []) {
    queryAsk.mockResolvedValueOnce(value);
  }
  queryAsk.mockResolvedValue(false);

  return { term, querySelect, queryAsk };
}

/**
 * Render an inline template file with the given context.
 * `templatePath` should point at a `.eta` file under `data/templates`.
 */
export async function renderTemplate(
  templatePath: URL,
  context: RenderContext,
): Promise<string> {
  const content = await readFile(templatePath, "utf-8");
  const eta = new Eta({ useWith: true });
  return eta.renderStringAsync(content, context);
}
