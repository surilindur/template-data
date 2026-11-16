import { describe, expect, it } from "vitest";
import { namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/isdb/inline/Compound.eta", () => {
  it("renders the image and title derived from the term value", async () => {
    const result = await renderTemplate("isdb", "Compound", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/0412_CMPD"),
    });

    expect(result.html).toContain(
      '<img loading=\'lazy\' data-source="https://idsm.elixir-czech.cz/chemweb/isdb/compound/svg?id=0412">',
    );
    expect(result.html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/isdb/0412_CMPD">0412</a>',
    );
  });

  it("renders the full term value when the pattern does not match", async () => {
    const result = await renderTemplate("isdb", "Compound", {
      term: namedNode("https://example.com/plain"),
    });

    expect(result.html).toContain(
      '<img loading=\'lazy\' data-source="https://example.com/plain">',
    );
    expect(result.html).toContain(
      '<a rel="external" href="https://example.com/plain">https://example.com/plain</a>',
    );
  });
});
