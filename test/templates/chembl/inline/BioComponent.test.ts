import { describe, expect, it } from "vitest";
import { literal, renderTemplate } from "../../renderer.ts";

describe("templates/chembl/inline/BioComponent.eta", () => {
  it("renders the term with its description", async () => {
    const html = await renderTemplate("chembl", "BioComponent", {
      term: literal("CHEMBL12345"),
      querySelect: [{ description: literal("Protein kinase") }],
    });

    expect(html).toContain(
      '<a rel="external" href="CHEMBL12345" target="_blank" title="opens in new tab">Protein kinase</a>',
    );
  });

  it("renders the term value when no description is found", async () => {
    const html = await renderTemplate("chembl", "BioComponent", {
      term: literal("CHEMBL12345"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="CHEMBL12345" target="_blank" title="opens in new tab">CHEMBL12345</a>',
    );
  });
});
