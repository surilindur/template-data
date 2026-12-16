import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/partial/Protein.eta", () => {
  it("renders labels, organisms and pathways when present", async () => {
    const html = await renderTemplate("pubchem", "Protein", {
      term: namedNode("https://www.ncbi.nlm.nih.gov/protein/AAB02188"),
      querySelectAll: [
        [{ label: literal("glyceraldehyde-3-phosphate dehydrogenase") }],
        [{ organism: literal("human") }],
        [{ pathway: literal("glycolysis") }],
      ],
      kind: "partial",
    });

    // The visualised label is autoescaped inside the heading.
    expect(html).toContain(
      "<h1> &lt;span&gt;glyceraldehyde-3-phosphate dehydrogenase&lt;/span&gt;",
    );
    expect(html).toContain(
      '<a rel="external" href="https://www.ncbi.nlm.nih.gov/protein/AAB02188" target="_blank" title="opens in new tab">PubChem</a>',
    );
    expect(html).toContain("<dt>Organisms</dt>");
    expect(html).toContain("<dd><span>human</span></dd>");
    expect(html).toContain("<dt>Pathways</dt>");
    expect(html).toContain("<dd><span>glycolysis</span></dd>");
  });

  it("falls back to the source URL when no values are found", async () => {
    const html = await renderTemplate("pubchem", "Protein", {
      term: namedNode("https://www.ncbi.nlm.nih.gov/protein/AAB02188"),
      querySelectAll: [[], [], []],
      kind: "partial",
    });

    expect(html).toContain("<h1> https://www.ncbi.nlm.nih.gov/protein/AAB02188");
    expect(html).not.toContain("<dt>Organisms</dt>");
    expect(html).not.toContain("<dt>Pathways</dt>");
  });
});
