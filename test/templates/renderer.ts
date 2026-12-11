import { Eta } from "eta";
import { literal, namedNode } from "oxigraph";
import type * as RDF from "@rdfjs/types";

/** A term, or the quad-like object expected by the generic Quad template. */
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
 * Render the inline template for the given dataset and class name using Eta with `useWith: true`
 * (the context attributes are exposed as globals) and a template context where `term` is a real
 * RDF term and the query functions return the provided results in order of call.
 *
 * Runs of whitespace in the rendered HTML are collapsed to single spaces so tests can assert
 * against the HTML without matching the template layout.
 */
export async function renderTemplate(
  dataset: string,
  className: string,
  options: {
    /**
     * The term being visualised. Defaults to a named node derived from the dataset and class name.
     * May also be a quad-like object exposing subject, predicate and object, as expected by the
     * generic Quad template.
     */
    term?: RenderTerm;
    /**
     * Array of responses, one per `querySelect` call. Each response is a single row record or
     * `undefined` for no results.
     */
    querySelect?: Array<Record<string, RDF.Term> | undefined>;
    /**
     * Array of boolean results, one per `queryAsk` call.
     */
    queryAsk?: boolean[];
    /**
     * Map from term to its visualisation HTML. Unmapped terms fall back to a simple span around
     * the term value.
     */
    visualiseTerm?: Map<RDF.Term, string>;
  } = {},
): Promise<string> {
  const term: RenderTerm = options.term ?? namedNode(`https://example.com/${dataset}/${className}`);
  const selectResults = [...(options.querySelect ?? [])];
  const askResults = [...(options.queryAsk ?? [])];
  const visualisations = options.visualiseTerm;

  // The query functions return the provided results in order of call.
  const context: ITemplateContext = {
    term,
    queryAsk: async () => askResults.shift() ?? false,
    querySelect: async () => selectResults.shift(),
    // No inline template uses `querySelectAll`; it is required by the context type only.
    querySelectAll: async () => [],
    visualiseTerm: async (value) => visualisations?.get(value) ?? `<span>${value.value}</span>`,
  };

  const rawHtml = await eta.renderAsync(`templates/${dataset}/inline/${className}.eta`, context);
  return rawHtml.replace(/\s+/gu, " ").trim();
}

export { literal, namedNode };
