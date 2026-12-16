import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/partial/Compound.eta", () => {
  it("renders the name with a structure when structures exist", async () => {
    const html = await renderTemplate("pubchem", "Compound", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID6495"),
      querySelect: [{ name: literal("Aspirin") }],
      queryAsk: [true],
      querySelectAll: [[], []],
      kind: "partial",
    });

    expect(html).toContain("Aspirin");
    expect(html).toContain(
      '<a rel="external" href="https://pubchem.ncbi.nlm.nih.gov/compound/6495" target="_blank" title="opens in new tab">PubChem</a>',
    );
    expect(html).toContain(
      '<img src="https://idsm.elixir-czech.cz/chemweb/pubchem/compound/svg?id=6495" alt="" aria-hidden="true">',
    );
    expect(html).not.toContain("<h2>Descriptors</h2>");
  });

  it("renders only the PubChem link when no name or structures exist", async () => {
    const html = await renderTemplate("pubchem", "Compound", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID6495"),
      querySelect: [undefined],
      queryAsk: [false],
      querySelectAll: [[], []],
      kind: "partial",
    });

    expect(html).toContain(
      '<a rel="external" href="https://pubchem.ncbi.nlm.nih.gov/compound/6495" target="_blank" title="opens in new tab">PubChem</a>',
    );
    expect(html).not.toContain("<img");
  });

  it("renders synonyms when present", async () => {
    const html = await renderTemplate("pubchem", "Compound", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID6495"),
      querySelect: [undefined],
      queryAsk: [false],
      querySelectAll: [[], [{ name: literal("Acetylsalicylic acid") }]],
      kind: "partial",
    });

    expect(html).toContain("<dt>Synonyms</dt>");
    expect(html).toContain("<dd><span>Acetylsalicylic acid</span></dd>");
  });

  it("renders descriptors when present", async () => {
    const html = await renderTemplate("pubchem", "Compound", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID6495"),
      querySelect: [undefined],
      queryAsk: [false],
      querySelectAll: [[{ title: literal("molecular formula"), value: literal("C9H8O4") }], []],
      kind: "partial",
    });

    expect(html).toContain("<h2>Descriptors</h2>");
    expect(html).toContain("<dt>molecular formula</dt>");
    expect(html).toContain("<dd><span>C9H8O4</span></dd>");
  });
});
