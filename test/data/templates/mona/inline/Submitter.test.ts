import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/mona/inline/Submitter.eta", () => {
  it("renders the term with its name", async () => {
    const result = await renderTemplate("mona", "Submitter", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/submitter1"),
      querySelect: [ { name: literal("Jan Novak") } ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/mona/submitter1">Jan Novak</a>',
    );
  });

  it("renders the term value when no name is found", async () => {
    const result = await renderTemplate("mona", "Submitter", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/mona/submitter1"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="https://idsm.elixir-czech.cz/rdf/mona/submitter1">https://idsm.elixir-czech.cz/rdf/mona/submitter1</a>',
    );
  });
});
