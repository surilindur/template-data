import { describe, expect, it } from "vitest";
import { literal, renderTemplate } from "../../renderer.ts";

describe("data/templates/chembl/inline/BioComponent.eta", () => {
  it("renders the term with its description", async () => {
    const result = await renderTemplate("chembl", "BioComponent", {
      term: literal("CHEMBL12345"),
      querySelect: [ { description: literal("Protein kinase") } ],
    });

    expect(result.html).toContain('<a rel="external" href="CHEMBL12345">Protein kinase</a>');
  });

  it("renders the term value when no description is found", async () => {
    const result = await renderTemplate("chembl", "BioComponent", {
      term: literal("CHEMBL12345"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain('<a rel="external" href="CHEMBL12345">CHEMBL12345</a>');
  });
});
