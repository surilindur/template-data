import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/partial/Substance.eta", () => {
  it("renders the compound heading with a structure when structures exist", async () => {
    const html = await renderTemplate("pubchem", "Substance", {
      term: namedNode("https://pubchem.ncbi.nlm.nih.gov/substance/SID100"),
      querySelect: [
        { compound: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID6495") },
      ],
      queryAsk: [true],
      querySelectAll: [[], [{ name: literal("aspirin") }]],
      kind: "partial",
    });

    expect(html).toContain("<h1> http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID6495");
    expect(html).toContain(
      '<a rel="external" href="https://pubchem.ncbi.nlm.nih.gov/substance/100" target="_blank" title="opens in new tab">PubChem</a>',
    );
    expect(html).toContain(
      '<img src="https://idsm.elixir-czech.cz/chemweb/pubchem/compound/svg?id=6495" alt="" aria-hidden="true">',
    );
    expect(html).toContain("<dt>Synonyms</dt>");
    expect(html).toContain("<dd><span>aspirin</span></dd>");
  });

  it("falls back to the source URL when no compound is found", async () => {
    const html = await renderTemplate("pubchem", "Substance", {
      term: namedNode("https://pubchem.ncbi.nlm.nih.gov/substance/SID100"),
      querySelect: [undefined],
      kind: "partial",
    });

    expect(html).toContain("<h1> https://pubchem.ncbi.nlm.nih.gov/substance/100");
    expect(html).not.toContain("<img");
  });

  it("renders descriptors when present without a structure", async () => {
    const html = await renderTemplate("pubchem", "Substance", {
      term: namedNode("https://pubchem.ncbi.nlm.nih.gov/substance/SID100"),
      querySelect: [
        { compound: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID6495") },
      ],
      queryAsk: [false],
      querySelectAll: [[{ title: literal("molecular formula"), value: literal("C9H8O4") }]],
      kind: "partial",
    });

    expect(html).not.toContain("<img");
    expect(html).toContain("<h2>Descriptors</h2>");
    expect(html).toContain("<dt>molecular formula</dt>");
    expect(html).toContain("<dd>C9H8O4</dd>");
  });
});
