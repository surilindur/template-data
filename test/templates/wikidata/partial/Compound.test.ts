import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/wikidata/partial/Compound.eta", () => {
  it("renders the label heading with a structure when structures exist", async () => {
    const html = await renderTemplate("wikidata", "Compound", {
      term: namedNode("http://www.wikidata.org/entity/Q12345"),
      querySelect: [{ label: literal("aspirin") }],
      queryAsk: [true],
      kind: "partial",
    });

    expect(html).toContain("<h1>aspirin</h1>");
    expect(html).toContain(
      '<img src="https://idsm.elixir-czech.cz/chemweb/wikidata/compound/svg?id=12345" alt="" aria-hidden="true">',
    );
  });

  it("falls back to the term URI when no label is found", async () => {
    const html = await renderTemplate("wikidata", "Compound", {
      term: namedNode("http://www.wikidata.org/entity/Q12345"),
      querySelect: [undefined],
      queryAsk: [false],
      kind: "partial",
    });

    expect(html).toContain("<h1>http://www.wikidata.org/entity/Q12345</h1>");
    expect(html).not.toContain("<img");
  });
});
