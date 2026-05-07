import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/chembl/partial/Substance.eta", () => {
  it("renders the name with a structure when structures exist", async () => {
    const html = await renderTemplate("chembl", "Substance", {
      term: namedNode("https://www.ebi.ac.uk/chembl/compound/CHEMBL1201"),
      querySelect: [{ name: literal("Aspirin") }],
      queryAsk: [true],
      kind: "partial",
    });

    expect(html).toContain(
      '<a rel="external" href="https://www.ebi.ac.uk/chembl/compound_report_card/CHEMBL1201" target="_blank" title="opens in new tab">Aspirin</a>',
    );
    expect(html).toContain("<h1>");
    expect(html).toContain(
      '[<a rel="external" href="https://www.ebi.ac.uk/chembl/compound_report_card/CHEMBL1201" target="_blank" title="opens in new tab">ChEMBL</a>]',
    );
    expect(html).toContain(
      '<img src="https://idsm.elixir-czech.cz/chemweb/chembl/compound/svg?id=1201" alt="" aria-hidden="true">',
    );
  });

  it("renders the term value without a name or structure when none are found", async () => {
    const html = await renderTemplate("chembl", "Substance", {
      term: namedNode("https://www.ebi.ac.uk/chembl/compound/CHEMBL1201"),
      querySelect: [undefined],
      queryAsk: [false],
      kind: "partial",
    });

    expect(html).toContain(
      '<a rel="external" href="https://www.ebi.ac.uk/chembl/compound_report_card/CHEMBL1201" target="_blank" title="opens in new tab">https://www.ebi.ac.uk/chembl/compound_report_card/CHEMBL1201</a>',
    );
    expect(html).not.toContain("<img");
  });

  it("renders synonyms when present", async () => {
    const html = await renderTemplate("chembl", "Substance", {
      term: namedNode("https://www.ebi.ac.uk/chembl/compound/CHEMBL1201"),
      querySelect: [undefined],
      queryAsk: [false],
      querySelectAll: [[], [{ name: literal("Aspirin") }]],
      kind: "partial",
    });

    expect(html).toContain("<dt>Synonyms</dt>");
    expect(html).toContain("<dd><span>Aspirin</span></dd>");
  });

  it("renders descriptors when present", async () => {
    const html = await renderTemplate("chembl", "Substance", {
      term: namedNode("https://www.ebi.ac.uk/chembl/compound/CHEMBL1201"),
      querySelect: [undefined],
      queryAsk: [false],
      querySelectAll: [
        [{ title: literal("canonical smiles"), value: literal("CC(=O)Oc1ccccc1C(=O)O") }],
        [],
      ],
      kind: "partial",
    });

    expect(html).toContain("<h2>Descriptors</h2>");
    expect(html).toContain("<dt>canonical smiles</dt>");
    expect(html).toContain("<dd><span>CC(=O)Oc1ccccc1C(=O)O</span></dd>");
  });
});
