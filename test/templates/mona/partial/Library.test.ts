import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/mona/partial/Library.eta", () => {
  it("renders the description when present", async () => {
    const html = await renderTemplate("mona", "Library", {
      term: namedNode("https://identifiers.org/research-space:RSC0000000001_LIB"),
      querySelect: [{ description: literal("A collection of reference spectra.") }],
      kind: "partial",
    });

    expect(html).toContain("<h2>Description</h2>");
    expect(html).toContain("<dt>Value</dt>");
    expect(html).toContain('<dd class="prewrap">A collection of reference spectra.</dd>');
  });

  it("renders nothing when no description is found", async () => {
    const html = await renderTemplate("mona", "Library", {
      term: namedNode("https://identifiers.org/research-space:RSC0000000001_LIB"),
      querySelect: [undefined],
      kind: "partial",
    });

    expect(html).not.toContain("<h2>Description</h2>");
    expect(html).not.toContain("<dl>");
  });
});
