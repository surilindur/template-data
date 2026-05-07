import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/isdb/inline/TypedDescriptor.eta", () => {
  it("renders the label with its type link", async () => {
    const html = await renderTemplate("isdb", "TypedDescriptor", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/typed1"),
      querySelect: [
        { label: literal("Molecular weight") },
        {
          type: namedNode("http://semanticscience.org/resource/SIO_010362"),
          label: literal("mass"),
        },
      ],
    });

    expect(html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/isdb/typed1" target="_blank" title="opens in new tab">Molecular weight</a>',
    );
    expect(html).toContain(
      '<a rel="external" href="http://semanticscience.org/resource/SIO_010362" target="_blank" title="opens in new tab">mass</a>',
    );
  });

  it("renders the term value without a type link when no data is found", async () => {
    const html = await renderTemplate("isdb", "TypedDescriptor", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/typed1"),
      querySelect: [undefined, undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/isdb/typed1" target="_blank" title="opens in new tab">https://idsm.elixir-czech.cz/rdf/isdb/typed1</a>',
    );
    expect(html).not.toContain("<small>");
  });
});
