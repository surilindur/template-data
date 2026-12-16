import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pdb/inline/Datablock.eta", () => {
  it("renders the title and identifier when data is found", async () => {
    const html = await renderTemplate("pdb", "Datablock", {
      term: namedNode("https://example.com/pdb/1ABC"),
      querySelect: [
        {
          title: literal("Compound 1ABC"),
          identifier: literal("1ABC"),
        },
      ],
    });

    expect(html).toContain(
      '<a rel="external" href="https://example.com/pdb/1ABC" target="_blank" title="opens in new tab">Compound 1ABC</a>',
    );
    expect(html).toContain("<small>1ABC</small>");
  });

  it("renders the term value without an identifier when no data is found", async () => {
    const html = await renderTemplate("pdb", "Datablock", {
      term: namedNode("https://example.com/pdb/1ABC"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="https://example.com/pdb/1ABC" target="_blank" title="opens in new tab">https://example.com/pdb/1ABC</a>',
    );
    expect(html).not.toContain("<small>");
  });
});
