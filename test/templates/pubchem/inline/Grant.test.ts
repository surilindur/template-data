import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/inline/Grant.eta", () => {
  it("renders the number with its agency link", async () => {
    const html = await renderTemplate("pubchem", "Grant", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/grant/1"),
      querySelect: [
        { number: literal("R01 CA235648") },
        {
          uri: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/organization/1"),
          name: literal("National Cancer Institute"),
        },
      ],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/grant/1" target="_blank" title="opens in new tab">R01 CA235648</a>',
    );
    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/organization/1" target="_blank" title="opens in new tab">National Cancer Institute</a>',
    );
  });

  it("renders the term value without an agency link when no data is found", async () => {
    const html = await renderTemplate("pubchem", "Grant", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/grant/1"),
      querySelect: [undefined, undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/grant/1" target="_blank" title="opens in new tab">http://rdf.ncbi.nlm.nih.gov/pubchem/grant/1</a>',
    );
    expect(html).not.toContain("<small>");
  });
});
