import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/generic/inline/NamedNode.eta", () => {
  it("renders the term with its label", async () => {
    const term = namedNode("https://example.com/foo");
    const html = await renderTemplate("generic", "NamedNode", {
      term,
      querySelect: [{ label: literal("Foo") }],
    });

    expect(html).toContain(
      '<a rel="external" href="https://example.com/foo" target="_blank" title="opens in new tab">Foo</a>',
    );
  });

  it("renders the term value when no label is found", async () => {
    const term = namedNode("https://example.com/foo");
    const html = await renderTemplate("generic", "NamedNode", {
      term,
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="https://example.com/foo" target="_blank" title="opens in new tab">https://example.com/foo</a>',
    );
  });
});
