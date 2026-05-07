import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/inline/Author.eta", () => {
  it("renders the term with its name", async () => {
    const html = await renderTemplate("pubchem", "Author", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/author/1"),
      querySelect: [{ name: literal("Jane Doe") }],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/author/1" target="_blank" title="opens in new tab">Jane Doe</a>',
    );
  });

  it("renders the term value when no name is found", async () => {
    const html = await renderTemplate("pubchem", "Author", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/author/1"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/author/1" target="_blank" title="opens in new tab">http://rdf.ncbi.nlm.nih.gov/pubchem/author/1</a>',
    );
  });
});
