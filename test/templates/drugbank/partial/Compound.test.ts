import { describe, expect, it } from "vitest";
import { namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/drugbank/partial/Compound.eta", () => {
  it("renders the structure image", async () => {
    const html = await renderTemplate("drugbank", "Compound", {
      term: namedNode("https://www.drugbank.ca/drugs/DB00006"),
      kind: "partial",
    });

    expect(html).toContain(
      '<img src="https://idsm.elixir-czech.cz/chemweb/drugbank/compound/svg?id=00006" alt="" aria-hidden="true">',
    );
  });
});
