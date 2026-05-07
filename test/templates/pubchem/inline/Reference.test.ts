import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/inline/Reference.eta", () => {
  it("renders the title with its publication details", async () => {
    const html = await renderTemplate("pubchem", "Reference", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/references/1"),
      querySelect: [
        {
          title: literal("A study of compounds"),
          date: literal("2023-05-17"),
          publication: literal("Nature"),
        },
      ],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/references/1" target="_blank" title="opens in new tab">A study of compounds</a>',
    );
    expect(html).toContain("<small>Nature, 2023</small>");
  });

  it("renders the term value without publication details when no data is found", async () => {
    const html = await renderTemplate("pubchem", "Reference", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/references/1"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/references/1" target="_blank" title="opens in new tab">http://rdf.ncbi.nlm.nih.gov/pubchem/references/1</a>',
    );
    expect(html).not.toContain("<small>");
  });
});
