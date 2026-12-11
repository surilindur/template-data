import { describe, expect, it } from "vitest";
import { namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/inline/Substance.eta", () => {
  it("renders the visualisation of the referenced compound", async () => {
    const compound = namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID935");
    const html = await renderTemplate("pubchem", "Substance", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/substances/1"),
      querySelect: [{ compound }],
      visualiseTerm: new Map([[compound, "<b>Acetaminophen</b>"]]),
    });

    // The mapped HTML (not the fallback) appears in the output, so `visualiseTerm` was called.
    expect(html).toContain("<b>Acetaminophen</b>");
  });

  it("renders the term value when no compound is referenced", async () => {
    const html = await renderTemplate("pubchem", "Substance", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/substances/1"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/substances/1" target="_blank">http://rdf.ncbi.nlm.nih.gov/pubchem/substances/1</a>',
    );
  });
});
