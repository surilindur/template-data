import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/pubchem/inline/Author.eta", () => {
  it("renders the term with its name", async () => {
    const result = await renderTemplate("pubchem", "Author", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/author/1"),
      querySelect: [ { name: literal("Jane Doe") } ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/author/1">Jane Doe</a>',
    );
  });

  it("renders the term value when no name is found", async () => {
    const result = await renderTemplate("pubchem", "Author", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/author/1"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/author/1">http://rdf.ncbi.nlm.nih.gov/pubchem/author/1</a>',
    );
  });
});
