import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/isdb/inline/Descriptor.eta", () => {
  it("renders the value with its unit", async () => {
    const html = await renderTemplate("isdb", "Descriptor", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/descriptor1"),
      querySelect: [{ value: literal("100"), unit: literal("g/mol") }],
    });

    expect(html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/isdb/descriptor1" target="_blank" title="opens in new tab">100 g/mol</a>',
    );
  });

  it("renders the value without a unit", async () => {
    const html = await renderTemplate("isdb", "Descriptor", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/descriptor1"),
      querySelect: [{ value: literal("100") }],
    });

    expect(html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/isdb/descriptor1" target="_blank" title="opens in new tab">100</a>',
    );
  });

  it("renders the term value when no data is found", async () => {
    const html = await renderTemplate("isdb", "Descriptor", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/descriptor1"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/isdb/descriptor1" target="_blank" title="opens in new tab">https://idsm.elixir-czech.cz/rdf/isdb/descriptor1</a>',
    );
  });
});
