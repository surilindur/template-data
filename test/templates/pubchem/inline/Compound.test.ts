import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/inline/Compound.eta", () => {
  it("renders the label with iupac name and a structure when structures exist", async () => {
    const html = await renderTemplate("pubchem", "Compound", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID935"),
      querySelect: [{ label: literal("Acetaminophen"), iupac: literal("N-acetyl-4-aminophenol") }],
      queryAsk: [true],
    });

    expect(html).toContain(
      '<object type="image/svg+xml" data="https://idsm.elixir-czech.cz/chemweb/pubchem/compound/svg?id=935"></object>',
    );
    expect(html).toContain(
      '<a rel="external" href="https://pubchem.ncbi.nlm.nih.gov/compound/935" target="_blank">Acetaminophen</a>',
    );
    expect(html).toContain("<small>N-acetyl-4-aminophenol</small>");
  });

  it("renders the term value without iupac name and structure when no data is found", async () => {
    const html = await renderTemplate("pubchem", "Compound", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID935"),
      querySelect: [undefined],
      queryAsk: [false],
    });

    expect(html).not.toContain("<object");
    expect(html).toContain(
      '<a rel="external" href="https://pubchem.ncbi.nlm.nih.gov/compound/935" target="_blank">http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID935</a>',
    );
    expect(html).not.toContain("<small>");
  });

  it("renders the label with a structure when no iupac name is found", async () => {
    const html = await renderTemplate("pubchem", "Compound", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID935"),
      querySelect: [{ label: literal("Acetaminophen") }],
      queryAsk: [true],
    });

    expect(html).toContain(
      '<object type="image/svg+xml" data="https://idsm.elixir-czech.cz/chemweb/pubchem/compound/svg?id=935"></object>',
    );
    expect(html).toContain(
      '<a rel="external" href="https://pubchem.ncbi.nlm.nih.gov/compound/935" target="_blank">Acetaminophen</a>',
    );
    expect(html).not.toContain("<small>");
  });
});
