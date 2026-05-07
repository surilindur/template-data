import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/partial/Pathway.eta", () => {
  it("renders the title heading and source link when present", async () => {
    const html = await renderTemplate("pubchem", "Pathway", {
      term: namedNode("https://pubchem.ncbi.nlm.nih.gov/pathway/SPDI0001"),
      querySelect: [
        { title: literal("glycolysis") },
        { match: literal("http://www.reactome.com/Pathway/R-HSA-70171") },
      ],
      querySelectAll: [[], []],
      kind: "partial",
    });

    expect(html).toContain("<h1> glycolysis");
    expect(html).toContain(
      '<a rel="external" href="http://www.reactome.com/Pathway/R-HSA-70171" target="_blank" title="opens in new tab">Source</a>',
    );
  });

  it("renders organisms and components when present", async () => {
    const html = await renderTemplate("pubchem", "Pathway", {
      term: namedNode("https://pubchem.ncbi.nlm.nih.gov/pathway/SPDI0001"),
      querySelect: [undefined, undefined],
      querySelectAll: [[{ organism: literal("human") }], [{ component: literal("hexokinase") }]],
      kind: "partial",
    });

    expect(html).toContain("<dt>Organisms</dt>");
    expect(html).toContain("<dd><span>human</span></dd>");
    expect(html).toContain("<dt>Components</dt>");
    expect(html).toContain("<dd><span>hexokinase</span></dd>");
  });

  it("falls back to the term URI when no values are found", async () => {
    const html = await renderTemplate("pubchem", "Pathway", {
      term: namedNode("https://pubchem.ncbi.nlm.nih.gov/pathway/SPDI0001"),
      querySelect: [undefined, undefined],
      querySelectAll: [[], []],
      kind: "partial",
    });

    expect(html).toContain("<h1> https://pubchem.ncbi.nlm.nih.gov/pathway/SPDI0001");
    expect(html).not.toContain(">Source</a>");
    expect(html).not.toContain("<dt>Organisms</dt>");
    expect(html).not.toContain("<dt>Components</dt>");
  });
});
