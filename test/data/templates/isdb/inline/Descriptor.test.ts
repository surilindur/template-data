import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/isdb/inline/Descriptor.eta", () => {
  it("renders the value with its unit", async () => {
    const result = await renderTemplate("isdb", "Descriptor", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/descriptor1"),
      querySelect: [ { value: literal("100"), unit: literal("g/mol") } ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/isdb/descriptor1">100 g/mol</a>',
    );
  });

  it("renders the value without a unit", async () => {
    const result = await renderTemplate("isdb", "Descriptor", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/descriptor1"),
      querySelect: [ { value: literal("100") } ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/isdb/descriptor1">100</a>',
    );
  });

  it("renders the term value when no data is found", async () => {
    const result = await renderTemplate("isdb", "Descriptor", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/descriptor1"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/isdb/descriptor1">https://idsm.elixir-czech.cz/rdf/isdb/descriptor1</a>',
    );
  });
});
