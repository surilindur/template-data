import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/molmedb/inline/Mol.eta", () => {
  it("renders the link with its label when data is found", async () => {
    const html = await renderTemplate("molmedb", "Mol", {
      term: namedNode("https://identifiers.org/molmedb/MM0001"),
      querySelect: [{ label: literal("Molecule A") }],
    });

    expect(html).toContain(
      '<a rel="external" href="https://molmedb.upol.cz/mol/MM0001" target="_blank" title="opens in new tab">Molecule A</a>',
    );
  });

  it("renders the link with the term value when no label is found", async () => {
    const html = await renderTemplate("molmedb", "Mol", {
      term: namedNode("https://identifiers.org/molmedb/MM0001"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="https://molmedb.upol.cz/mol/MM0001" target="_blank" title="opens in new tab">https://identifiers.org/molmedb/MM0001</a>',
    );
  });
});
