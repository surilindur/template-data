import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/inline/Protein.eta", () => {
  it("renders the label with its organism link", async () => {
    const html = await renderTemplate("pubchem", "Protein", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/protein/1"),
      querySelect: [
        { label: literal("BRCA1") },
        {
          url: namedNode("https://purl.uniprot.org/core/organism_9606"),
          label: literal("Homo sapiens"),
        },
      ],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/protein/1" target="_blank" title="opens in new tab">BRCA1</a>',
    );
    expect(html).toContain(
      '<a rel="external" href="https://purl.uniprot.org/core/organism_9606" target="_blank" title="opens in new tab">Homo sapiens</a>',
    );
  });

  it("renders the term value without an organism link when no data is found", async () => {
    const html = await renderTemplate("pubchem", "Protein", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/protein/1"),
      querySelect: [undefined, undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/protein/1" target="_blank" title="opens in new tab">http://rdf.ncbi.nlm.nih.gov/pubchem/protein/1</a>',
    );
    expect(html).not.toContain("<small>");
  });
});
