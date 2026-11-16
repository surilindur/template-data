import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/pubchem/inline/Reference.eta", () => {
  it("renders the title with its publication details", async () => {
    const result = await renderTemplate("pubchem", "Reference", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/references/1"),
      querySelect: [ {
            title: literal("A study of compounds"),
            date: literal("2023-05-17"),
            publication: literal("Nature"),
          }, ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/references/1">A study of compounds</a>',
    );
    expect(result.html).toContain("<small>Nature, 2023</small>");
  });

  it("renders the term value without publication details when no data is found", async () => {
    const result = await renderTemplate("pubchem", "Reference", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/references/1"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/references/1">http://rdf.ncbi.nlm.nih.gov/pubchem/references/1</a>',
    );
    expect(result.html).not.toContain("<small>");
  });
});
