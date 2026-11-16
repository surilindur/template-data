import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/pubchem/inline/Book.eta", () => {
  it("renders the title with its publisher", async () => {
    const result = await renderTemplate("pubchem", "Book", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/book/1"),
      querySelect: [ { title: literal("Organic Chemistry"), publisher: literal("Wiley") } ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/book/1">Organic Chemistry, Wiley</a>',
    );
  });

  it("renders only the title when no publisher is found", async () => {
    const result = await renderTemplate("pubchem", "Book", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/book/1"),
      querySelect: [ { title: literal("Organic Chemistry") } ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/book/1">Organic Chemistry</a>',
    );
  });

  it("renders the term value when no data is found", async () => {
    const result = await renderTemplate("pubchem", "Book", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/book/1"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/book/1">http://rdf.ncbi.nlm.nih.gov/pubchem/book/1</a>',
    );
  });
});
