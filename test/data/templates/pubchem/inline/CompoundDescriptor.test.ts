import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/pubchem/inline/CompoundDescriptor.eta", () => {
  it("renders the value with its unit", async () => {
    const result = await renderTemplate("pubchem", "CompoundDescriptor", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID935"),
      querySelect: [ { value: literal("151.16"), unit: literal("g/mol") } ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID935">151.16 g/mol</a>',
    );
  });

  it("renders the value without a unit", async () => {
    const result = await renderTemplate("pubchem", "CompoundDescriptor", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID935"),
      querySelect: [ { value: literal("151.16") } ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID935">151.16</a>',
    );
  });

  it("renders the term value when no data is found", async () => {
    const result = await renderTemplate("pubchem", "CompoundDescriptor", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID935"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID935">http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID935</a>',
    );
  });
});
