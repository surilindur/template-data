import type * as RDF from "@rdfjs/types";
import { describe, expect, it } from "vitest";
import { namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/pubchem/inline/Substance.eta", () => {
  it("renders the visualisation of the referenced compound", async () => {
    const compound = namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID935");
    const result = await renderTemplate("pubchem", "Substance", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/substances/1"),
      querySelect: [ { compound } ],
      visualiseTerm: new Map<RDF.Term, string>([[compound, "<b>Acetaminophen</b>"]]),
    });

    expect(result.html).toContain("<b>Acetaminophen</b>");
    expect(result.visualisedTerms).toEqual([compound]);
  });

  it("renders the term value when no compound is referenced", async () => {
    const result = await renderTemplate("pubchem", "Substance", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/substances/1"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/substances/1">http://rdf.ncbi.nlm.nih.gov/pubchem/substances/1</a>',
    );
    expect(result.visualisedTerms).toHaveLength(0);
  });
});
