import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/mona/inline/Compound.eta", () => {
  it("renders the name with a structure when structures exist", async () => {
    const html = await renderTemplate("mona", "Compound", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/1_CMPD"),
      querySelect: [{ name: literal("Acetone") }],
      queryAsk: [true],
    });

    expect(html).toContain(
      '<img src="https://idsm.elixir-czech.cz/chemweb/mona/compound/svg?id=1" alt="" aria-hidden="true">',
    );
    expect(html).toContain(
      '<a rel="external" href="https://mona.fiehnlab.ucdavis.edu/spectra/display/1" target="_blank" title="opens in new tab">Acetone</a>',
    );
  });

  it("renders the term value without a structure when no name is found", async () => {
    const html = await renderTemplate("mona", "Compound", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/1_CMPD"),
      querySelect: [undefined],
      queryAsk: [false],
    });

    expect(html).not.toContain("<img");
    expect(html).toContain(
      '<a rel="external" href="https://mona.fiehnlab.ucdavis.edu/spectra/display/1" target="_blank" title="opens in new tab">https://idsm.elixir-czech.cz/rdf/mona/1_CMPD</a>',
    );
  });
});
