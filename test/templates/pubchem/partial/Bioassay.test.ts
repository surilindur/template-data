import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/partial/Bioassay.eta", () => {
  it("renders the title with description, protocol and comment when present", async () => {
    const html = await renderTemplate("pubchem", "Bioassay", {
      term: namedNode("https://pubchem.ncbi.nlm.nih.gov/bioassay/718"),
      querySelect: [
        { title: literal("Primary bile acid screening assay") },
        { value: literal("This assay identifies potential bile acids.") },
        { value: literal("Incubate and measure.") },
        { value: literal("Results are preliminary.") },
      ],
      kind: "partial",
    });

    expect(html).toContain(
      '<a rel="external" href="https://pubchem.ncbi.nlm.nih.gov/bioassay/718" target="_blank" title="opens in new tab">PubChem</a>',
    );
    expect(html).toContain("Primary bile acid screening assay");
    expect(html).toContain("<dl>");
    expect(html).toContain("<dt>Description</dt>");
    expect(html).toContain('<dd class="prewrap">This assay identifies potential bile acids.</dd>');
    expect(html).toContain("<dt>Protocol</dt>");
    expect(html).toContain('<dd class="prewrap">Incubate and measure.</dd>');
    expect(html).toContain("<dt>Comment</dt>");
    expect(html).toContain('<dd class="prewrap">Results are preliminary.</dd>');
  });

  it("renders no sections when no values are found", async () => {
    const html = await renderTemplate("pubchem", "Bioassay", {
      term: namedNode("https://pubchem.ncbi.nlm.nih.gov/bioassay/718"),
      querySelect: [undefined, undefined, undefined, undefined],
      kind: "partial",
    });

    expect(html).not.toContain("<dl>");
  });
});
