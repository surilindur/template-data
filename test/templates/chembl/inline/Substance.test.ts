import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/chembl/inline/Substance.eta", () => {
  it("renders the name with a structure when structures exist", async () => {
    const html = await renderTemplate("chembl", "Substance", {
      term: namedNode("https://www.ebi.ac.uk/chembl/compound/CHEMBL1201"),
      querySelect: [{ name: literal("Aspirin") }],
      queryAsk: [true],
    });

    expect(html).toContain(
      '<object type="image/svg+xml" data="https://idsm.elixir-czech.cz/chemweb/chembl/compound/svg?id=1201"></object>',
    );
    expect(html).toContain(
      '<a rel="external" href="https://www.ebi.ac.uk/chembl/compound/CHEMBL1201" target="_blank">Aspirin</a>',
    );
  });

  it("renders the term value without a structure when no name is found", async () => {
    const html = await renderTemplate("chembl", "Substance", {
      term: namedNode("https://www.ebi.ac.uk/chembl/compound/CHEMBL1201"),
      querySelect: [undefined],
      queryAsk: [false],
    });

    expect(html).not.toContain("<object");
    expect(html).toContain(
      '<a rel="external" href="https://www.ebi.ac.uk/chembl/compound/CHEMBL1201" target="_blank">https://www.ebi.ac.uk/chembl/compound/CHEMBL1201</a>',
    );
  });
});
