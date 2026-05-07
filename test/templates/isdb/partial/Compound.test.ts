import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/isdb/partial/Compound.eta", () => {
  it("renders the structure image without descriptors when none are found", async () => {
    const html = await renderTemplate("isdb", "Compound", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/72638_CMPD"),
      querySelectAll: [[]],
      kind: "partial",
    });

    expect(html).toContain(
      '<img src="https://idsm.elixir-czech.cz/chemweb/isdb/compound/svg?id=72638" alt="" aria-hidden="true">',
    );
    expect(html).not.toContain("<h2>Descriptors</h2>");
  });

  it("renders descriptors with and without units", async () => {
    const html = await renderTemplate("isdb", "Compound", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/72638_CMPD"),
      querySelectAll: [
        [
          { title: literal("IUPAC InChI"), value: literal("InChI=1S/C9H8O4") },
          { title: literal("exact mass"), value: literal("180.042259"), unit: literal("g/mol") },
        ],
      ],
      kind: "partial",
    });

    expect(html).toContain("<h2>Descriptors</h2>");
    expect(html).toContain("<dt>IUPAC InChI</dt>");
    expect(html).toContain('<dd class="prewrap">InChI=1S/C9H8O4</dd>');
    expect(html).toContain('<dd class="prewrap">180.042259 g/mol</dd>');
  });
});
