import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/mona/inline/TypedDescriptor.eta", () => {
  it("renders the term with its name", async () => {
    const result = await renderTemplate("mona", "TypedDescriptor", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/typed1"),
      querySelect: [ { name: literal("Retention time") } ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/mona/typed1">Retention time</a>',
    );
  });

  it("renders the term value when no name is found", async () => {
    const result = await renderTemplate("mona", "TypedDescriptor", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/typed1"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/mona/typed1">https://idsm.elixir-czech.cz/rdf/mona/typed1</a>',
    );
  });
});
