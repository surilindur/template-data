import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/pubchem/inline/Gene.eta", () => {
  it("renders the symbol and label with its organism link", async () => {
    const result = await renderTemplate("pubchem", "Gene", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/gene/1"),
      querySelect: [ { label: literal("Glutathione S-transferase A1") }, { uri: namedNode("http://www.uniprot.org/gene/1"), label: literal("GSTA1") }, { uri: namedNode("https://purl.uniprot.org/core/organism_9606"), label: literal("Homo sapiens") }, ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/gene/1">GSTA1 Glutathione S-transferase A1</a>',
    );
    expect(result.html).toContain(
      '<a rel="external" href="https://purl.uniprot.org/core/organism_9606">Homo sapiens</a>',
    );
  });

  it("renders the term value without an organism link when no data is found", async () => {
    const result = await renderTemplate("pubchem", "Gene", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/gene/1"),
      querySelect: [ undefined, undefined, undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/gene/1">http://rdf.ncbi.nlm.nih.gov/pubchem/gene/1</a>',
    );
    expect(result.html).not.toContain("<small>");
  });

  it("renders only the label when no symbol is found", async () => {
    const result = await renderTemplate("pubchem", "Gene", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/gene/1"),
      querySelect: [ { label: literal("Glutathione S-transferase A1") }, undefined, undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/gene/1">Glutathione S-transferase A1</a>',
    );
  });
});
