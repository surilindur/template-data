import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/pubchem/inline/Cell.eta", () => {
  it("renders the label with its organism link", async () => {
    const result = await renderTemplate("pubchem", "Cell", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/cell/1"),
      querySelect: [ { label: literal("HEK293") }, { uri: namedNode("https://purl.uniprot.org/core/organism_9606"), label: literal("Homo sapiens") }, ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/cell/1">HEK293</a>',
    );
    expect(result.html).toContain(
      '<a rel="external" href="https://purl.uniprot.org/core/organism_9606">Homo sapiens</a>',
    );
  });

  it("renders the term value without an organism link when no data is found", async () => {
    const result = await renderTemplate("pubchem", "Cell", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/cell/1"),
      querySelect: [ undefined, undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/cell/1">http://rdf.ncbi.nlm.nih.gov/pubchem/cell/1</a>',
    );
    expect(result.html).not.toContain("<small>");
  });
});
