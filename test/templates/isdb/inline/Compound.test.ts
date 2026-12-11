import { describe, expect, it } from "vitest";
import { namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/isdb/inline/Compound.eta", () => {
  it("renders the image and title derived from the term value", async () => {
    const html = await renderTemplate("isdb", "Compound", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/0412_CMPD"),
    });

    expect(html).toContain(
      "<img loading='lazy' data-source=\"https://idsm.elixir-czech.cz/chemweb/isdb/compound/svg?id=0412\">",
    );
    expect(html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/isdb/0412_CMPD" target="_blank">0412</a>',
    );
  });

  it("renders the full term value when the pattern does not match", async () => {
    const html = await renderTemplate("isdb", "Compound", {
      term: namedNode("https://example.com/plain"),
    });

    expect(html).toContain("<img loading='lazy' data-source=\"https://example.com/plain\">");
    expect(html).toContain(
      '<a rel="external" href="https://example.com/plain" target="_blank">https://example.com/plain</a>',
    );
  });
});
