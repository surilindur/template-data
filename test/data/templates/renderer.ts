import { vi } from "vitest";
import { Eta } from "eta";
import { literal, namedNode } from "oxigraph";
import type * as RDF from "@rdfjs/types";

export interface ITemplateContext {
  /**
   * The term being visualised.
   */
  term: RDF.Term;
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

export interface IRenderedTemplate {
  html: string;
  querySelectCalls: Array<{
    query: string;
    bindings: Record<string, RDF.NamedNode | RDF.Literal>[];
  }>;
  querySelectAllCalls: Array<{
    query: string;
    bindings: Record<string, RDF.NamedNode | RDF.Literal>[];
  }>;
  queryAskCalls: Array<{
    query: string;
    bindings: Record<string, RDF.NamedNode | RDF.Literal>[];
  }>;
  visualisedTerms: RDF.Term[];
}

const eta = new Eta({
  autoEscape: true,
  useWith: true,
  views: process.cwd(),
});

/**
 * Render the inline template for the given dataset and class name using Eta with
 * `useWith: true` (the context attributes are exposed as globals) and a template
 * context where `term` is a real RDF term and the query functions are stubs that
 * return the provided results in order of call.
 */
export async function renderTemplate(
  dataset: string,
  className: string,
  options: {
    term?: RDF.Term;
    /**
     * Array of responses, one per `querySelect` call. Each response is a single
     * row record or `undefined` for no results.
     */
    querySelect?: Array<Record<string, RDF.Term> | undefined>;
    /**
     * Array of responses, one per `querySelectAll` call. Each response is an array
     * of row records.
     */
    querySelectAll?: Array<Record<string, RDF.Term>[]>;
    /**
     * Array of boolean results, one per `queryAsk` call.
     */
    queryAsk?: boolean[];
    /**
     * Map from term to its visualisation HTML.
     */
    visualiseTerm?: Map<RDF.Term, string>;
  } = {},
): Promise<IRenderedTemplate> {
  const term = options.term ?? namedNode(`https://example.com/${dataset}/${className}`);
  const selectResults = [...(options.querySelect ?? [])];
  const selectAllResults = [...(options.querySelectAll ?? [])];
  const askResults = [...(options.queryAsk ?? [])];
  const visualisations = options.visualiseTerm ?? new Map<RDF.Term, string>();

  const mockQuerySelect = vi.fn(
    async (_query: string, _bindings: Record<string, RDF.NamedNode | RDF.Literal>[]) => {
      return selectResults.shift();
    },
  );
  const mockQuerySelectAll = vi.fn(
    async (_query: string, _bindings: Record<string, RDF.NamedNode | RDF.Literal>[]) => {
      return selectAllResults.shift() ?? [];
    },
  );
  const mockQueryAsk = vi.fn(
    async (_query: string, _bindings: Record<string, RDF.NamedNode | RDF.Literal>[]) => {
      return askResults.shift() ?? false;
    },
  );
  const mockVisualiseTerm = vi.fn(async (value: RDF.Term) => {
    return visualisations.get(value) ?? `<span>${value.value}</span>`;
  });

  const context: ITemplateContext = {
    term,
    queryAsk: mockQueryAsk,
    querySelect: mockQuerySelect,
    querySelectAll: mockQuerySelectAll,
    visualiseTerm: mockVisualiseTerm,
  };

  const templatePath = `data/templates/${dataset}/inline/${className}.eta`;
  const rawHtml = await eta.renderAsync(templatePath, context);

  return {
    /**
     * The rendered HTML with runs of whitespace collapsed to single spaces.
     */
    html: rawHtml.replace(/\s+/gu, " ").trim(),
    querySelectCalls: mockQuerySelect.mock.calls.map((args) => ({
      query: args[0],
      bindings: args[1],
    })),
    querySelectAllCalls: mockQuerySelectAll.mock.calls.map((args) => ({
      query: args[0],
      bindings: args[1],
    })),
    queryAskCalls: mockQueryAsk.mock.calls.map((args) => ({
      query: args[0],
      bindings: args[1],
    })),
    visualisedTerms: mockVisualiseTerm.mock.calls.map(([value]) => value),
  };
}

export { literal, namedNode };
