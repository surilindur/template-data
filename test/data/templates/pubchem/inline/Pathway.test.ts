import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/pubchem/inline/Pathway.eta", () => {
  it("renders the title with its organism link", async () => {
    const result = await renderTemplate("pubchem", "Pathway", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/pathways/HSA00010"),
      querySelect: [ { title: literal("Ras signaling pathway") }, { url: namedNode("https://purl.uniprot.org/core/organism_9606"), label: literal("Homo sapiens") }, ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/pathways/HSA00010">Ras signaling pathway</a>',
    );
    expect(result.html).toContain(
      '<a rel="external" href="https://purl.uniprot.org/core/organism_9606">Homo sapiens</a>',
    );
  });

  it("renders the term value without an organism link when no data is found", async () => {
    const result = await renderTemplate("pubchem", "Pathway", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/pathways/HSA00010"),
      querySelect: [ undefined, undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/pathways/HSA00010">http://rdf.ncbi.nlm.nih.gov/pubchem/pathways/HSA00010</a>',
    );
    expect(result.html).not.toContain("<small>");
  });
});
