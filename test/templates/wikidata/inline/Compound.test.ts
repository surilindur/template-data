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
      '<object type="image/svg+xml" data="https://idsm.elixir-czech.cz/chemweb/wikidata/compound/svg?id=423307"></object>',
    );
    expect(html).toContain(
      '<a rel="external" href="https://www.wikidata.org/wiki/Q423307" target="_blank">acetaminophen</a>',
    );
  });

  it("renders the term value without a structure when no label is found", async () => {
    const html = await renderTemplate("wikidata", "Compound", {
      term: namedNode("http://www.wikidata.org/entity/Q423307"),
      querySelect: [undefined],
      queryAsk: [false],
    });

    expect(html).not.toContain("<object");
    expect(html).toContain(
      '<a rel="external" href="https://www.wikidata.org/wiki/Q423307" target="_blank">http://www.wikidata.org/entity/Q423307</a>',
    );
  });
});
