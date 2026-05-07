import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/mona/inline/Peak.eta", () => {
  it("renders the label with its position and annotation", async () => {
    const html = await renderTemplate("mona", "Peak", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/peak1"),
      querySelect: [
        { label: literal("Molecular ion") },
        { position: literal("79.08"), annotation: literal("base peak") },
      ],
    });

    expect(html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/mona/peak1" target="_blank" title="opens in new tab">Molecular ion</a>',
    );
    expect(html).toContain("<small>peak at 79.08 m/z (base peak)</small>");
  });

  it("renders the term value without position when no data is found", async () => {
    const html = await renderTemplate("mona", "Peak", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/peak1"),
      querySelect: [undefined, undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/mona/peak1" target="_blank" title="opens in new tab">https://idsm.elixir-czech.cz/rdf/mona/peak1</a>',
    );
    expect(html).not.toContain("<small>");
  });
});
