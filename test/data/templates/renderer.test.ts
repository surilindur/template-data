import type * as RDF from "@rdfjs/types";
import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "./renderer.ts";

describe("test/data/templates/renderer.ts", () => {
  it("renders the term with default values when no options are provided", async () => {
    const result = await renderTemplate("generic", "NamedNode");

    expect(result.querySelectCalls[0].bindings).toHaveLength(1);
    expect(result.querySelectCalls[0].bindings[0].term.value).toBe(
      "https://example.com/generic/NamedNode",
    );
    expect(result.html).toContain(
      '<a rel="external" href="https://example.com/generic/NamedNode">https://example.com/generic/NamedNode</a>',
    );
  });

  it("exposes the calls to the query functions with their bindings", async () => {
    const term = literal("42", namedNode("http://www.w3.org/2001/XMLSchema#integer"));
    const result = await renderTemplate("generic", "Literal", {
      term,
      querySelect: [ { label: literal("integer") } ],
    });

    expect(result.querySelectCalls).toHaveLength(1);
    expect(result.querySelectCalls[0].query).toContain("?term rdfs:label ?label");
    expect(result.querySelectCalls[0].bindings).toHaveLength(1);
    // The template binds the datatype as the query variable, not the literal itself.
    expect(result.querySelectCalls[0].bindings[0].term.value).toBe(
      "http://www.w3.org/2001/XMLSchema#integer",
    );
  });

  it("returns the stubbed results to the query functions in order of call", async () => {
    const result = await renderTemplate("chebi", "Compound", {
      term: namedNode("http://purl.obolibrary.org/obo/CHEBI_13420"),
      querySelect: [ { name: literal("glucose") } ],
      queryAsk: [false, true],
    });

    expect(result.queryAskCalls).toHaveLength(2);
    expect(result.html).toContain("glucose");
  });

  it("visualises terms with the provided visualisations", async () => {
    const compound = namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID935");
    const result = await renderTemplate("pubchem", "Substance", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/substances/1"),
      querySelect: [ { compound } ],
      visualiseTerm: new Map<RDF.Term, string>([[compound, "<b>Acetaminophen</b>"]]),
    });

    expect(result.html).toContain("<b>Acetaminophen</b>");
  });

  it("visualises terms with a default span when no visualisation is provided", async () => {
    const compound = namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID935");
    const result = await renderTemplate("pubchem", "Substance", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/substances/1"),
      querySelect: [ { compound } ],
    });

    expect(result.html).toContain(
      "<span>http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID935</span>",
    );
  });
});
