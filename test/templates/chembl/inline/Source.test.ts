import { describe, expect, it } from "vitest";
import { literal, renderTemplate } from "../../renderer.ts";

describe("templates/chembl/inline/Source.eta", () => {
  it("renders the term with its description", async () => {
    const html = await renderTemplate("chembl", "Source", {
      term: literal("CHEMBL51"),
      querySelect: [{ description: literal("Journal of Medicinal Chemistry") }],
    });

    expect(html).toContain(
      '<a rel="external" href="CHEMBL51" target="_blank" title="opens in new tab">Journal of Medicinal Chemistry</a>',
    );
  });

  it("renders the term value when no description is found", async () => {
    const html = await renderTemplate("chembl", "Source", {
      term: literal("CHEMBL51"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="CHEMBL51" target="_blank" title="opens in new tab">CHEMBL51</a>',
    );
  });
});
