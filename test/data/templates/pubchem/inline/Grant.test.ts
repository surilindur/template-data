import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/pubchem/inline/Grant.eta", () => {
  it("renders the number with its agency link", async () => {
    const result = await renderTemplate("pubchem", "Grant", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/grant/1"),
      querySelect: [ { number: literal("R01 CA235648") }, { uri: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/organization/1"), name: literal("National Cancer Institute") }, ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/grant/1">R01 CA235648</a>',
    );
    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/organization/1">National Cancer Institute</a>',
    );
  });

  it("renders the term value without an agency link when no data is found", async () => {
    const result = await renderTemplate("pubchem", "Grant", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/grant/1"),
      querySelect: [ undefined, undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/grant/1">http://rdf.ncbi.nlm.nih.gov/pubchem/grant/1</a>',
    );
    expect(result.html).not.toContain("<small>");
  });
});
