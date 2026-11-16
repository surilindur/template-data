import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/generic/inline/NamedNode.eta", () => {
  it("renders the term with its label", async () => {
    const term = namedNode("https://example.com/foo");
    const result = await renderTemplate("generic", "NamedNode", {
      term,
      querySelect: [ { label: literal("Foo") } ],
    });

    expect(result.html).toContain('<a rel="external" href="https://example.com/foo">Foo</a>');
  });

  it("renders the term value when no label is found", async () => {
    const term = namedNode("https://example.com/foo");
    const result = await renderTemplate("generic", "NamedNode", {
      term,
      querySelect: [ undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="https://example.com/foo">https://example.com/foo</a>',
    );
  });
});
