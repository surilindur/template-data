import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/mona/inline/TypedDescriptor.eta", () => {
  it("renders the term with its name", async () => {
    const html = await renderTemplate("mona", "TypedDescriptor", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/typed1"),
      querySelect: [{ name: literal("Retention time") }],
    });

    expect(html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/mona/typed1" target="_blank" title="opens in new tab">Retention time</a>',
    );
  });

  it("renders the term value when no name is found", async () => {
    const html = await renderTemplate("mona", "TypedDescriptor", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/typed1"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/mona/typed1" target="_blank" title="opens in new tab">https://idsm.elixir-czech.cz/rdf/mona/typed1</a>',
    );
  });
});
