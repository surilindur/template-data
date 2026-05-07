import { describe, expect, it } from "vitest";
import { literal, renderTemplate } from "../../renderer.ts";

describe("templates/chembl/inline/CellLine.eta", () => {
  it("renders the term with its description", async () => {
    const html = await renderTemplate("chembl", "CellLine", {
      term: literal("CHEMBL1473"),
      querySelect: [{ description: literal("Human cell line") }],
    });

    expect(html).toContain(
      '<a rel="external" href="CHEMBL1473" target="_blank" title="opens in new tab">Human cell line</a>',
    );
  });

  it("renders the term value when no description is found", async () => {
    const html = await renderTemplate("chembl", "CellLine", {
      term: literal("CHEMBL1473"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="CHEMBL1473" target="_blank" title="opens in new tab">CHEMBL1473</a>',
    );
  });
});
