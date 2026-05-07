import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/mona/inline/Submitter.eta", () => {
  it("renders the term with its name", async () => {
    const html = await renderTemplate("mona", "Submitter", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/submitter1"),
      querySelect: [{ name: literal("Jan Novak") }],
    });

    expect(html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/mona/submitter1" target="_blank" title="opens in new tab">Jan Novak</a>',
    );
  });

  it("renders the term value when no name is found", async () => {
    const html = await renderTemplate("mona", "Submitter", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/submitter1"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/mona/submitter1" target="_blank" title="opens in new tab">https://idsm.elixir-czech.cz/rdf/mona/submitter1</a>',
    );
  });
});
