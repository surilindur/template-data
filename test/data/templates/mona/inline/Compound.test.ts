import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/mona/inline/Compound.eta", () => {
  it("renders the name with a structure when structures exist", async () => {
    const result = await renderTemplate("mona", "Compound", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/1_CMPD"),
      querySelect: [ { name: literal("Acetone") } ],
      queryAsk: [true],
    });

    expect(result.html).toContain(
      '<object type="image/svg+xml" data="https://idsm.elixir-czech.cz/chemweb/mona/compound/svg?id=1"></object>',
    );
    expect(result.html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/mona/1_CMPD">Acetone</a>',
    );
  });

  it("renders the term value without a structure when no name is found", async () => {
    const result = await renderTemplate("mona", "Compound", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/1_CMPD"),
      querySelect: [ undefined ],
      queryAsk: [false],
    });

    expect(result.html).not.toContain("<object");
    expect(result.html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/mona/1_CMPD">https://idsm.elixir-czech.cz/rdf/mona/1_CMPD</a>',
    );
  });
});
