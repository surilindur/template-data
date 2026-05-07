import { Eta } from "eta";
import { literal, namedNode } from "oxigraph";
import type * as RDF from "@rdfjs/types";

/** A term, or the triple-like object expected by the generic Triple template. */
export type RenderTerm = RDF.Term | { subject: RDF.Term; predicate: RDF.Term; object: RDF.Term };

export interface ITemplateContext {
  /**
   * The term being visualised.
   */
  term: RenderTerm;
  /**
   * Execute the SPARQL ASK query and return the result.
   */
  queryAsk: (
    query: string,
    bindings: Record<string, RDF.NamedNode | RDF.Literal>[],
  ) => Promise<boolean>;
  /**
   * Execute the SPARQL SELECT query and return the first bindings as record.
   */
  querySelect: (
    query: string,
    bindings: Record<string, RDF.NamedNode | RDF.Literal>[],
  ) => Promise<Record<string, RDF.Term> | undefined>;
  /**
   * Execute the SPARQL SELECT query and return all bindings as an array of records.
   */
  querySelectAll: (
    query: string,
    bindings: Record<string, RDF.NamedNode | RDF.Literal>[],
  ) => Promise<Record<string, RDF.Term>[]>;
  /**
   * Generate an HTML visualisation of the term.
   */
  visualiseTerm: (term: RDF.Term) => Promise<string>;
}

const eta = new Eta({
  autoEscape: true,
  useWith: true,
  views: process.cwd(),
});

/**
 * Render the given template for the dataset and class name using Eta with `useWith: true` (the
 * context attributes are exposed as globals) and a template context where `term` is a real RDF
 * term and the query functions return the provided results in order of call.
 *
 * The template kind defaults to `inline`; pass `partial` to render the partial template variant.
 * Runs of whitespace in the rendered HTML are collapsed to single spaces so tests can assert
 * against the HTML without matching the template layout.
 */
export async function renderTemplate(
  dataset: string,
  className: string,
  options: {
    /**
     * The term being visualised. Defaults to a named node derived from the dataset and class name.
     * May also be a triple-like object exposing subject, predicate and object, as expected by the
     * generic Triple template.
     */
    term?: RenderTerm;
    /**
     * Array of responses, one per `querySelect` call. Each response is a single row record; pass
     * `null` to simulate a call with no bindings (`undefined` is the sentinel for a missing entry
     * in the array itself).
     */
    querySelect?: Array<Record<string, RDF.Term> | undefined>;
    /**
     * Array of boolean results, one per `queryAsk` call.
     */
    queryAsk?: boolean[];
    /**
     * Array of binding arrays, one per `querySelectAll` call. Each entry holds the rows returned
     * by that call; calls without an entry return no bindings.
     */
    querySelectAll?: Array<Array<Record<string, RDF.Term>>>;
    /**
     * Map from term to its visualisation HTML. Unmapped terms fall back to a simple span around
     * the term value.
     */
    visualiseTerm?: Map<RDF.Term, string>;
    /**
     * The template kind: `inline` (default) or `partial`.
     */
    kind?: "inline" | "partial";
  } = {},
): Promise<string> {
  const term: RenderTerm = options.term ?? namedNode(`https://example.com/${dataset}/${className}`);
  const selectResults = [...(options.querySelect ?? [])];
  const askResults = [...(options.queryAsk ?? [])];
  const selectAllResults = [...(options.querySelectAll ?? [])];
  const visualisations = options.visualiseTerm;

  // The query functions return the provided results in order of call.
  const context: ITemplateContext = {
    term,
    queryAsk: async () => askResults.shift() ?? false,
    querySelect: async () => selectResults.shift(),
    querySelectAll: async () => selectAllResults.shift() ?? [],
    // The value is serialised as the raw term value when it is a plain string, mirroring how
    // callers pass through literal values instead of full terms.
    visualiseTerm: async (value) =>
      visualisations?.get(value) ??
      `<span>${typeof value === "string" ? value : value.value}</span>`,
  };

  const kind = options.kind ?? "inline";
  const rawHtml = await eta.renderAsync(`templates/${dataset}/${kind}/${className}.eta`, context);
  return rawHtml.replace(/\s+/gu, " ").trim();
}

export { literal, namedNode };
