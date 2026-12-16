import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/mona/inline/Experiment.eta", () => {
  it("renders the name with a structure when structures exist", async () => {
    const html = await renderTemplate("mona", "Experiment", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/12_EXP"),
      querySelect: [{ name: literal("Gas chromatography") }],
      queryAsk: [true],
    });

    expect(html).toContain(
      '<img src="https://idsm.elixir-czech.cz/chemweb/mona/compound/svg?id=12" alt="" aria-hidden="true">',
    );
    expect(html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/mona/12_EXP" target="_blank" title="opens in new tab">Gas chromatography</a>',
    );
  });

  it("renders the term value without a structure when no name is found", async () => {
    const html = await renderTemplate("mona", "Experiment", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/12_EXP"),
      querySelect: [undefined],
      queryAsk: [false],
    });

    expect(html).not.toContain("<img");
    expect(html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/mona/12_EXP" target="_blank" title="opens in new tab">https://idsm.elixir-czech.cz/rdf/mona/12_EXP</a>',
    );
  });
});
