import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/mona/partial/Compound.eta", () => {
  it("renders names with a structure when structures exist", async () => {
    const html = await renderTemplate("mona", "Compound", {
      term: namedNode("https://identifiers.org/research-space:RSC0000000001_CMPD"),
      querySelectAll: [[{ name: literal("aspirin") }], []],
      queryAsk: [true],
      kind: "partial",
    });

    expect(html).toContain("<h1>");
    expect(html).toContain("Names:");
    expect(html).toContain("<span>aspirin</span>");
    expect(html).toContain(
      '<img src="https://idsm.elixir-czech.cz/chemweb/mona/compound/svg?id=research-space:RSC0000000001" alt="" aria-hidden="true">',
    );
    expect(html).not.toContain("<h2>Descriptors</h2>");
  });

  it("renders without names or structure when none exist", async () => {
    const html = await renderTemplate("mona", "Compound", {
      term: namedNode("https://identifiers.org/research-space:RSC0000000001_CMPD"),
      querySelectAll: [[], []],
      queryAsk: [false],
      kind: "partial",
    });

    expect(html).not.toContain("<h1>");
    expect(html).not.toContain("<img");
  });

  it("renders descriptors with and without units", async () => {
    const html = await renderTemplate("mona", "Compound", {
      term: namedNode("https://identifiers.org/research-space:RSC0000000001_CMPD"),
      querySelectAll: [
        [],
        [
          { title: literal("molecular formula"), value: literal("C9H8O4") },
          { title: literal("exact mass"), value: literal("180.042259"), unit: literal("g/mol") },
        ],
      ],
      queryAsk: [false],
      kind: "partial",
    });

    expect(html).toContain("<h2>Descriptors</h2>");
    expect(html).toContain("<dt>molecular formula</dt>");
    expect(html).toContain('<dd class="prewrap">C9H8O4</dd>');
    expect(html).toContain('<dd class="prewrap">180.042259 g/mol</dd>');
  });
});
