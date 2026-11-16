import { describe, expect, it } from "vitest";
import { literal, renderTemplate } from "../../renderer.ts";

describe("data/templates/chembl/inline/Assay.eta", () => {
  it("renders the term with its description", async () => {
    const result = await renderTemplate("chembl", "Assay", {
      term: literal("CHEMBL456"),
      querySelect: [ { description: literal("Kinase assay") } ],
    });

    expect(result.html).toContain('<a rel="external" href="CHEMBL456">Kinase assay</a>');
  });

  it("renders the term value when no description is found", async () => {
    const result = await renderTemplate("chembl", "Assay", {
      term: literal("CHEMBL456"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain('<a rel="external" href="CHEMBL456">CHEMBL456</a>');
  });
});
