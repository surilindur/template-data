import { describe, expect, it } from "vitest";
import { literal, renderTemplate } from "../../renderer.ts";

describe("data/templates/chembl/inline/CellLine.eta", () => {
  it("renders the term with its description", async () => {
    const result = await renderTemplate("chembl", "CellLine", {
      term: literal("CHEMBL1473"),
      querySelect: [ { description: literal("Human cell line") } ],
    });

    expect(result.html).toContain('<a rel="external" href="CHEMBL1473">Human cell line</a>');
  });

  it("renders the term value when no description is found", async () => {
    const result = await renderTemplate("chembl", "CellLine", {
      term: literal("CHEMBL1473"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain('<a rel="external" href="CHEMBL1473">CHEMBL1473</a>');
  });
});
