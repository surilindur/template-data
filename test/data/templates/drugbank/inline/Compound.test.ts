import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/drugbank/inline/Compound.eta", () => {
  it("renders the label with a structure image", async () => {
    const term = namedNode("https://www.drugbank.ca/metabolites/DB00115");
    const result = await renderTemplate("drugbank", "Compound", {
      term,
      querySelect: [ { label: literal("Paracetamol") } ],
    });

    expect(result.html).toContain(
      '<object type="image/svg+xml" data="https://idsm.elixir-czech.cz/chemweb/drugbank/compound/svg?id=00115"></object>',
    );
    expect(result.html).toContain(
      '<a rel="external" href="https://www.drugbank.ca/metabolites/DB00115">Paracetamol</a>',
    );
  });

  it("renders the term value when no label is found", async () => {
    const term = namedNode("https://www.drugbank.ca/metabolites/DB00115");
    const result = await renderTemplate("drugbank", "Compound", {
      term,
      querySelect: [ undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="https://www.drugbank.ca/metabolites/DB00115">https://www.drugbank.ca/metabolites/DB00115</a>',
    );
  });
});
