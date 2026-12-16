import { describe, expect, it } from "vitest";
import { literal, renderTemplate } from "../../renderer.ts";

describe("templates/chembl/inline/Mechanism.eta", () => {
  it("renders the term with its mechanism description", async () => {
    const html = await renderTemplate("chembl", "Mechanism", {
      term: literal("CHEMBL3142"),
      querySelect: [{ description: literal("Inhibitor of kinase") }],
    });

    expect(html).toContain(
      '<a rel="external" href="CHEMBL3142" target="_blank" title="opens in new tab">Inhibitor of kinase</a>',
    );
  });

  it("renders the term value when no description is found", async () => {
    const html = await renderTemplate("chembl", "Mechanism", {
      term: literal("CHEMBL3142"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="CHEMBL3142" target="_blank" title="opens in new tab">CHEMBL3142</a>',
    );
  });
});
