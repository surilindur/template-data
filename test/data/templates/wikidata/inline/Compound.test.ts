import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/wikidata/inline/Compound.eta", () => {
  it("renders the label with a structure when structures exist", async () => {
    const result = await renderTemplate("wikidata", "Compound", {
      term: namedNode("http://www.wikidata.org/entity/Q423307"),
      querySelect: [ { label: literal("acetaminophen") } ],
      queryAsk: [true],
    });

    expect(result.html).toContain(
      '<object type="image/svg+xml" data="https://idsm.elixir-czech.cz/chemweb/wikidata/compound/svg?id=423307"></object>',
    );
    expect(result.html).toContain(
      '<a rel="external" href="http://www.wikidata.org/entity/Q423307">acetaminophen</a>',
    );
  });

  it("renders the term value without a structure when no label is found", async () => {
    const result = await renderTemplate("wikidata", "Compound", {
      term: namedNode("http://www.wikidata.org/entity/Q423307"),
      querySelect: [ undefined ],
      queryAsk: [false],
    });

    expect(result.html).not.toContain("<object");
    expect(result.html).toContain(
      '<a rel="external" href="http://www.wikidata.org/entity/Q423307">http://www.wikidata.org/entity/Q423307</a>',
    );
  });
});
