import { describe, expect, it } from "vitest";
import { literal, renderTemplate } from "../../renderer.ts";

describe("templates/chembl/inline/TargetComponent.eta", () => {
  it("renders the term with its description", async () => {
    const html = await renderTemplate("chembl", "TargetComponent", {
      term: literal("CHEMBL218"),
      querySelect: [{ description: literal("EGFR protein") }],
    });

    expect(html).toContain(
      '<a rel="external" href="CHEMBL218" target="_blank" title="opens in new tab">EGFR protein</a>',
    );
  });

  it("renders the term value when no description is found", async () => {
    const html = await renderTemplate("chembl", "TargetComponent", {
      term: literal("CHEMBL218"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="CHEMBL218" target="_blank" title="opens in new tab">CHEMBL218</a>',
    );
  });
});
