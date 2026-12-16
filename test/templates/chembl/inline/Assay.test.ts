import { describe, expect, it } from "vitest";
import { literal, renderTemplate } from "../../renderer.ts";

describe("templates/chembl/inline/Assay.eta", () => {
  it("renders the term with its description", async () => {
    const html = await renderTemplate("chembl", "Assay", {
      term: literal("CHEMBL456"),
      querySelect: [{ description: literal("Kinase assay") }],
    });

    expect(html).toContain(
      '<a rel="external" href="CHEMBL456" target="_blank" title="opens in new tab">Kinase assay</a>',
    );
  });

  it("renders the term value when no description is found", async () => {
    const html = await renderTemplate("chembl", "Assay", {
      term: literal("CHEMBL456"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="CHEMBL456" target="_blank" title="opens in new tab">CHEMBL456</a>',
    );
  });
});
