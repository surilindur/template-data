import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/chebi/inline/Compound.eta", () => {
  it("renders the name with a structure when structures exist and the term is not deprecated", async () => {
    const term = namedNode("http://purl.obolibrary.org/obo/CHEBI_13420");
    const html = await renderTemplate("chebi", "Compound", {
      term,
      querySelect: [{ name: literal("glucose") }],
      queryAsk: [false, true],
    });

    expect(html).toContain(
      '<img src="https://idsm.elixir-czech.cz/chemweb/chebi/compound/svg?id=13420" alt="" aria-hidden="true">',
    );
    expect(html).toContain(
      '<a rel="external" href="https://www.ebi.ac.uk/chebi/CHEBI:13420" target="_blank" title="opens in new tab"> glucose </a>',
    );
  });

  it("renders the deprecated name without a structure", async () => {
    const term = namedNode("http://purl.obolibrary.org/obo/CHEBI_27765");
    const html = await renderTemplate("chebi", "Compound", {
      term,
      querySelect: [{ name: literal("glucose 6-phosphate") }],
      queryAsk: [true],
    });

    expect(html).toContain("<s> glucose 6-phosphate </s> (deprecated)");
    expect(html).not.toContain("<img");
  });

  it("renders the term value when no name is found", async () => {
    const term = namedNode("http://purl.obolibrary.org/obo/CHEBI_13420");
    const html = await renderTemplate("chebi", "Compound", {
      term,
      querySelect: [undefined],
      queryAsk: [false, false],
    });

    expect(html).toContain(
      '<a rel="external" href="https://www.ebi.ac.uk/chebi/CHEBI:13420" target="_blank" title="opens in new tab"> http://purl.obolibrary.org/obo/CHEBI_13420 </a>',
    );
  });
});
