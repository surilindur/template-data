import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/chembl/inline/Substance.eta", () => {
  it("renders the name with a structure when structures exist", async () => {
    const result = await renderTemplate("chembl", "Substance", {
      term: namedNode("https://www.ebi.ac.uk/chembl/compound/CHEMBL1201"),
      querySelect: [ { name: literal("Aspirin") } ],
      queryAsk: [true],
    });

    expect(result.html).toContain(
      '<object type="image/svg+xml" data="https://idsm.elixir-czech.cz/chemweb/chembl/compound/svg?id=1201"></object>',
    );
    expect(result.html).toContain(
      '<a rel="external" href="https://www.ebi.ac.uk/chembl/compound/CHEMBL1201">Aspirin</a>',
    );
  });

  it("renders the term value without a structure when no name is found", async () => {
    const result = await renderTemplate("chembl", "Substance", {
      term: namedNode("https://www.ebi.ac.uk/chembl/compound/CHEMBL1201"),
      querySelect: [ undefined ],
      queryAsk: [false],
    });

    expect(result.html).not.toContain("<object");
    expect(result.html).toContain(
      '<a rel="external" href="https://www.ebi.ac.uk/chembl/compound/CHEMBL1201">https://www.ebi.ac.uk/chembl/compound/CHEMBL1201</a>',
    );
  });
});
