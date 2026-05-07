import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/drugbank/inline/Compound.eta", () => {
  it("renders the label with a structure image", async () => {
    const term = namedNode("https://www.drugbank.ca/metabolites/DB00115");
    const html = await renderTemplate("drugbank", "Compound", {
      term,
      querySelect: [{ label: literal("Paracetamol") }],
    });

    expect(html).toContain(
      '<img src="https://idsm.elixir-czech.cz/chemweb/drugbank/compound/svg?id=00115" alt="" aria-hidden="true">',
    );
    expect(html).toContain(
      '<a rel="external" href="https://go.drugbank.com/drugs/DB00115" target="_blank" title="opens in new tab">Paracetamol</a>',
    );
  });

  it("renders the term value when no label is found", async () => {
    const term = namedNode("https://www.drugbank.ca/metabolites/DB00115");
    const html = await renderTemplate("drugbank", "Compound", {
      term,
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="https://go.drugbank.com/drugs/DB00115" target="_blank" title="opens in new tab">https://www.drugbank.ca/metabolites/DB00115</a>',
    );
  });
});
