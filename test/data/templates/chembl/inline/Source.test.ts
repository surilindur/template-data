import { describe, expect, it } from "vitest";
import { literal, renderTemplate } from "../../renderer.ts";

describe("data/templates/chembl/inline/Source.eta", () => {
  it("renders the term with its description", async () => {
    const result = await renderTemplate("chembl", "Source", {
      term: literal("CHEMBL51"),
      querySelect: [ { description: literal("Journal of Medicinal Chemistry") } ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="CHEMBL51">Journal of Medicinal Chemistry</a>',
    );
  });

  it("renders the term value when no description is found", async () => {
    const result = await renderTemplate("chembl", "Source", {
      term: literal("CHEMBL51"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain('<a rel="external" href="CHEMBL51">CHEMBL51</a>');
  });
});
