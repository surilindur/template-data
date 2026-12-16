import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/inline/Book.eta", () => {
  it("renders the title with its publisher", async () => {
    const html = await renderTemplate("pubchem", "Book", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/book/1"),
      querySelect: [{ title: literal("Organic Chemistry"), publisher: literal("Wiley") }],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/book/1" target="_blank" title="opens in new tab">Organic Chemistry, Wiley</a>',
    );
  });

  it("renders only the title when no publisher is found", async () => {
    const html = await renderTemplate("pubchem", "Book", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/book/1"),
      querySelect: [{ title: literal("Organic Chemistry") }],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/book/1" target="_blank" title="opens in new tab">Organic Chemistry</a>',
    );
  });

  it("renders the term value when no data is found", async () => {
    const html = await renderTemplate("pubchem", "Book", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/book/1"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/book/1" target="_blank" title="opens in new tab">http://rdf.ncbi.nlm.nih.gov/pubchem/book/1</a>',
    );
  });
});
