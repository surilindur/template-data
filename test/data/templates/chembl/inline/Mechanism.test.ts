import { describe, expect, it } from "vitest";
import { literal, renderTemplate } from "../../renderer.ts";

describe("data/templates/chembl/inline/Mechanism.eta", () => {
  it("renders the term with its mechanism description", async () => {
    const result = await renderTemplate("chembl", "Mechanism", {
      term: literal("CHEMBL3142"),
      querySelect: [ { description: literal("Inhibitor of kinase") } ],
    });

    expect(result.html).toContain('<a rel="external" href="CHEMBL3142">Inhibitor of kinase</a>');
  });

  it("renders the term value when no description is found", async () => {
    const result = await renderTemplate("chembl", "Mechanism", {
      term: literal("CHEMBL3142"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain('<a rel="external" href="CHEMBL3142">CHEMBL3142</a>');
  });
});
