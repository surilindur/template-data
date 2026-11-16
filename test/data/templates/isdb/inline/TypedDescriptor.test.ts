import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/isdb/inline/TypedDescriptor.eta", () => {
  it("renders the label with its type link", async () => {
    const result = await renderTemplate("isdb", "TypedDescriptor", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/typed1"),
      querySelect: [ { label: literal("Molecular weight") }, { type: namedNode("http://semanticscience.org/resource/SIO_010362"), label: literal("mass") }, ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/isdb/typed1">Molecular weight</a>',
    );
    expect(result.html).toContain(
      '<a rel="external" href="http://semanticscience.org/resource/SIO_010362">mass</a>',
    );
  });

  it("renders the term value without a type link when no data is found", async () => {
    const result = await renderTemplate("isdb", "TypedDescriptor", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/typed1"),
      querySelect: [ undefined, undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/isdb/typed1">https://idsm.elixir-czech.cz/rdf/isdb/typed1</a>',
    );
    expect(result.html).not.toContain("<small>");
  });
});
