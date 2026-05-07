import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/chembl/inline/Compound.eta", () => {
  it("renders the structure and label when structures exist", async () => {
    const html = await renderTemplate("chembl", "Compound", {
      term: namedNode("https://www.ebi.ac.uk/chembl/compound/CHEMBL123"),
      querySelect: [{ label: literal("Aspirin") }],
      queryAsk: [true],
    });

    expect(html).toContain(
      '<img src="https://idsm.elixir-czech.cz/chemweb/chembl/compound/svg?id=123" alt="" aria-hidden="true">',
    );
    expect(html).toContain(
      '<a rel="external" href="https://www.ebi.ac.uk/chembl/explore/compound/CHEMBL123" target="_blank" title="opens in new tab">Aspirin</a>',
    );
  });

  it("renders the term value without a structure when no structures exist", async () => {
    const html = await renderTemplate("chembl", "Compound", {
      term: namedNode("https://www.ebi.ac.uk/chembl/compound/CHEMBL123"),
      querySelect: [undefined],
      queryAsk: [false],
    });

    expect(html).toContain(
      '<a rel="external" href="https://www.ebi.ac.uk/chembl/explore/compound/CHEMBL123" target="_blank" title="opens in new tab">https://www.ebi.ac.uk/chembl/compound/CHEMBL123</a>',
    );
    expect(html).not.toContain("<img");
  });
});
