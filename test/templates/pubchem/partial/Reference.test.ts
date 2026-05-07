import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/partial/Reference.eta", () => {
  it("renders the title heading and citations when present", async () => {
    const html = await renderTemplate("pubchem", "Reference", {
      term: namedNode("https://pubchem.ncbi.nlm.nih.gov/reference/1234"),
      querySelect: [{ title: literal("A study about bile acids") }],
      querySelectAll: [[{ citation: literal("doi:10.1000/example") }]],
      kind: "partial",
    });

    expect(html).toContain("<h1> A study about bile acids");
    expect(html).toContain("<dt>Citations</dt>");
    expect(html).toContain("<dd><span>doi:10.1000/example</span></dd>");
  });

  it("falls back to the term URI when no values are found", async () => {
    const html = await renderTemplate("pubchem", "Reference", {
      term: namedNode("https://pubchem.ncbi.nlm.nih.gov/reference/1234"),
      querySelect: [undefined],
      querySelectAll: [[]],
      kind: "partial",
    });

    expect(html).toContain("<h1> https://pubchem.ncbi.nlm.nih.gov/reference/1234");
    expect(html).not.toContain("<dt>Citations</dt>");
  });
});
