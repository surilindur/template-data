import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/partial/Gene.eta", () => {
  it("renders the title heading, symbol and organism when present", async () => {
    const html = await renderTemplate("pubchem", "Gene", {
      term: namedNode("https://www.ncbi.nlm.nih.gov/gene/?term=1234"),
      querySelect: [
        { title: literal("tyrosine 3-monooxygenase") },
        { symbol: literal("DDAH1") },
        { organism: literal("human") },
      ],
      kind: "partial",
    });

    expect(html).toContain("<h1> tyrosine 3-monooxygenase");
    expect(html).toContain(
      '<a rel="external" href="https://www.ncbi.nlm.nih.gov/gene/?term=1234" target="_blank" title="opens in new tab">PubChem</a>',
    );
    expect(html).toContain("<h2>Description</h2>");
    expect(html).toContain("<dt>Symbol</dt>");
    expect(html).toContain("<dd><span>DDAH1</span></dd>");
    expect(html).toContain("<dt>Organism</dt>");
    expect(html).toContain("<dd><span>human</span></dd>");
  });

  it("renders alternative titles and pathways when present", async () => {
    const html = await renderTemplate("pubchem", "Gene", {
      term: namedNode("https://www.ncbi.nlm.nih.gov/gene/?term=1234"),
      querySelect: [undefined, undefined, undefined],
      querySelectAll: [
        [{ title: literal("dimethylarginine dimethylaminohydrolase") }],
        [{ pathway: literal("arginine metabolism") }],
      ],
      kind: "partial",
    });

    expect(html).toContain("<dt>Alternative titles</dt>");
    expect(html).toContain("<dd><span>dimethylarginine dimethylaminohydrolase</span></dd>");
    expect(html).toContain("<dt>Pathways</dt>");
    expect(html).toContain("<dd><span>arginine metabolism</span></dd>");
  });

  it("renders only the heading when no values are found", async () => {
    const html = await renderTemplate("pubchem", "Gene", {
      term: namedNode("https://www.ncbi.nlm.nih.gov/gene/?term=1234"),
      querySelect: [undefined, undefined, undefined],
      querySelectAll: [[], []],
      kind: "partial",
    });

    expect(html).toContain("<h1> https://www.ncbi.nlm.nih.gov/gene/?term=1234");
    expect(html).not.toContain("<h2>Description</h2>");
    expect(html).not.toContain("<dt>Alternative titles</dt>");
    expect(html).not.toContain("<dt>Pathways</dt>");
  });
});
