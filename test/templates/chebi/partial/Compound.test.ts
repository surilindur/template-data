import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/chebi/partial/Compound.eta", () => {
  it("renders the name with a structure when structures exist", async () => {
    const html = await renderTemplate("chebi", "Compound", {
      term: namedNode("http://purl.obolibrary.org/obo/CHEBI_15377"),
      querySelect: [{ name: literal("Aspirin") }],
      queryAsk: [true],
      kind: "partial",
    });

    expect(html).toContain(
      '<a rel="external" href="http://purl.obolibrary.org/obo/CHEBI_15377" target="_blank" title="opens in new tab">Aspirin</a>',
    );
    expect(html).toContain(
      '[<a rel="external" href="https://www.ebi.ac.uk/chebi/CHEBI:15377" target="_blank" title="opens in new tab">ChEBI</a>]',
    );
    expect(html).toContain(
      '<img src="https://idsm.elixir-czech.cz/chemweb/chebi/compound/svg?id=15377" alt="" aria-hidden="true">',
    );
  });

  it("renders the term value without a structure when no name or structures exist", async () => {
    const html = await renderTemplate("chebi", "Compound", {
      term: namedNode("http://purl.obolibrary.org/obo/CHEBI_15377"),
      querySelect: [undefined],
      queryAsk: [false],
      kind: "partial",
    });

    expect(html).not.toContain("<img");
    expect(html).toContain(
      '<a rel="external" href="http://purl.obolibrary.org/obo/CHEBI_15377" target="_blank" title="opens in new tab">http://purl.obolibrary.org/obo/CHEBI_15377</a>',
    );
  });

  it("renders synonyms when present", async () => {
    const html = await renderTemplate("chebi", "Compound", {
      term: namedNode("http://purl.obolibrary.org/obo/CHEBI_15377"),
      querySelect: [{ name: literal("Aspirin") }],
      queryAsk: [false],
      querySelectAll: [[], [{ name: literal("  Acetylsalicylic acid ") }]],
      kind: "partial",
    });

    expect(html).toContain("<dt>Synonyms</dt>");
    expect(html).toContain("<dd>Acetylsalicylic acid</dd>");
    expect(html).not.toContain("<h2>Descriptors</h2>");
  });

  it("renders descriptors when present", async () => {
    const html = await renderTemplate("chebi", "Compound", {
      term: namedNode("http://purl.obolibrary.org/obo/CHEBI_15377"),
      querySelect: [{ name: literal("Aspirin") }],
      queryAsk: [false],
      querySelectAll: [[{ title: literal("molecular formula"), value: literal("C9H8O4") }], []],
      kind: "partial",
    });

    expect(html).toContain("<h2>Descriptors</h2>");
    expect(html).toContain("<dt>molecular formula</dt>");
    expect(html).toContain("<dd><span>C9H8O4</span></dd>");
  });
});
