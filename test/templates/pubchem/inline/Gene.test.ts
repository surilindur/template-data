import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/inline/Gene.eta", () => {
  it("renders the symbol and label with its organism link", async () => {
    const html = await renderTemplate("pubchem", "Gene", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/gene/1"),
      querySelect: [
        { label: literal("Glutathione S-transferase A1") },
        { uri: namedNode("http://www.uniprot.org/gene/1"), label: literal("GSTA1") },
        {
          uri: namedNode("https://purl.uniprot.org/core/organism_9606"),
          label: literal("Homo sapiens"),
        },
      ],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/gene/1" target="_blank" title="opens in new tab">GSTA1 Glutathione S-transferase A1</a>',
    );
    expect(html).toContain(
      '<a rel="external" href="https://purl.uniprot.org/core/organism_9606" target="_blank" title="opens in new tab">Homo sapiens</a>',
    );
  });

  it("renders the term value without an organism link when no data is found", async () => {
    const html = await renderTemplate("pubchem", "Gene", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/gene/1"),
      querySelect: [undefined, undefined, undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/gene/1" target="_blank" title="opens in new tab">http://rdf.ncbi.nlm.nih.gov/pubchem/gene/1</a>',
    );
    expect(html).not.toContain("<small>");
  });

  it("renders only the label when no symbol is found", async () => {
    const html = await renderTemplate("pubchem", "Gene", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/gene/1"),
      querySelect: [{ label: literal("Glutathione S-transferase A1") }, undefined, undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/gene/1" target="_blank" title="opens in new tab">Glutathione S-transferase A1</a>',
    );
  });
});
