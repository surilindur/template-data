import { describe, expect, it } from "vitest";
import { namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/isdb/inline/Compound.eta", () => {
  it("renders the image and title derived from the term value", async () => {
    const html = await renderTemplate("isdb", "Compound", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/0412_CMPD"),
    });

    expect(html).toContain(
      '<img src="https://idsm.elixir-czech.cz/chemweb/isdb/compound/svg?id=0412" alt="" aria-hidden="true">',
    );
    expect(html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/isdb/0412_CMPD" target="_blank" title="opens in new tab">0412</a>',
    );
  });

  it("renders the full term value when the pattern does not match", async () => {
    const html = await renderTemplate("isdb", "Compound", {
      term: namedNode("https://example.com/plain"),
    });

    expect(html).toContain('<img src="https://example.com/plain" alt="" aria-hidden="true">');
    expect(html).toContain(
      '<a rel="external" href="https://example.com/plain" target="_blank" title="opens in new tab">https://example.com/plain</a>',
    );
  });
});
