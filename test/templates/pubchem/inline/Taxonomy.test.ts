import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/inline/Taxonomy.eta", () => {
  it("renders the term with its label", async () => {
    const html = await renderTemplate("pubchem", "Taxonomy", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/taxonomy/9606"),
      querySelect: [{ label: literal("Homo sapiens") }],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/taxonomy/9606" target="_blank" title="opens in new tab">Homo sapiens</a>',
    );
  });

  it("renders the term value when no label is found", async () => {
    const html = await renderTemplate("pubchem", "Taxonomy", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/taxonomy/9606"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/taxonomy/9606" target="_blank" title="opens in new tab">http://rdf.ncbi.nlm.nih.gov/pubchem/taxonomy/9606</a>',
    );
  });
});
