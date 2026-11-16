import { describe, expect, it } from "vitest";
import { literal, renderTemplate } from "../../renderer.ts";

describe("data/templates/chembl/inline/TargetComponent.eta", () => {
  it("renders the term with its description", async () => {
    const result = await renderTemplate("chembl", "TargetComponent", {
      term: literal("CHEMBL218"),
      querySelect: [ { description: literal("EGFR protein") } ],
    });

    expect(result.html).toContain('<a rel="external" href="CHEMBL218">EGFR protein</a>');
  });

  it("renders the term value when no description is found", async () => {
    const result = await renderTemplate("chembl", "TargetComponent", {
      term: literal("CHEMBL218"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain('<a rel="external" href="CHEMBL218">CHEMBL218</a>');
  });
});
