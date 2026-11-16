import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/pubchem/inline/Source.eta", () => {
  it("renders the term with its title", async () => {
    const result = await renderTemplate("pubchem", "Source", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/source/1"),
      querySelect: [ { title: literal("Journal of Chemical Information and Modeling") } ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/source/1">Journal of Chemical Information and Modeling</a>',
    );
  });

  it("renders the term value when no title is found", async () => {
    const result = await renderTemplate("pubchem", "Source", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/source/1"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/source/1">http://rdf.ncbi.nlm.nih.gov/pubchem/source/1</a>',
    );
  });
});
