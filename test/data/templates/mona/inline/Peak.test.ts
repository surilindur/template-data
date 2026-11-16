import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/mona/inline/Peak.eta", () => {
  it("renders the label with its position and annotation", async () => {
    const result = await renderTemplate("mona", "Peak", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/peak1"),
      querySelect: [ { label: literal("Molecular ion") }, { position: literal("79.08"), annotation: literal("base peak") } ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/mona/peak1">Molecular ion</a>',
    );
    expect(result.html).toContain("<small>peak at 79.08 m/z (base peak)</small>");
  });

  it("renders the term value without position when no data is found", async () => {
    const result = await renderTemplate("mona", "Peak", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/peak1"),
      querySelect: [ undefined, undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/mona/peak1">https://idsm.elixir-czech.cz/rdf/mona/peak1</a>',
    );
    expect(result.html).not.toContain("<small>");
  });
});
