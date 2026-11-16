import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/pubchem/inline/Taxonomy.eta", () => {
  it("renders the term with its label", async () => {
    const result = await renderTemplate("pubchem", "Taxonomy", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/taxonomy/9606"),
      querySelect: [ { label: literal("Homo sapiens") } ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/taxonomy/9606">Homo sapiens</a>',
    );
  });

  it("renders the term value when no label is found", async () => {
    const result = await renderTemplate("pubchem", "Taxonomy", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/taxonomy/9606"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/taxonomy/9606">http://rdf.ncbi.nlm.nih.gov/pubchem/taxonomy/9606</a>',
    );
  });
});
