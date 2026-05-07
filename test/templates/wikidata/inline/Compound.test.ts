import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/wikidata/inline/Compound.eta", () => {
  it("renders the label with a structure when structures exist", async () => {
    const html = await renderTemplate("wikidata", "Compound", {
      term: namedNode("http://www.wikidata.org/entity/Q423307"),
      querySelect: [{ label: literal("acetaminophen") }],
      queryAsk: [true],
    });

    expect(html).toContain(
      '<img src="https://idsm.elixir-czech.cz/chemweb/wikidata/compound/svg?id=423307" alt="" aria-hidden="true">',
    );
    expect(html).toContain(
      '<a rel="external" href="https://www.wikidata.org/wiki/Q423307" target="_blank" title="opens in new tab">acetaminophen</a>',
    );
  });

  it("renders the term value without a structure when no label is found", async () => {
    const html = await renderTemplate("wikidata", "Compound", {
      term: namedNode("http://www.wikidata.org/entity/Q423307"),
      querySelect: [undefined],
      queryAsk: [false],
    });

    expect(html).not.toContain("<img");
    expect(html).toContain(
      '<a rel="external" href="https://www.wikidata.org/wiki/Q423307" target="_blank" title="opens in new tab">http://www.wikidata.org/entity/Q423307</a>',
    );
  });
});
