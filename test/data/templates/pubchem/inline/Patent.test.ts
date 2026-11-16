import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/pubchem/inline/Patent.eta", () => {
  it("renders the title with its details", async () => {
    const result = await renderTemplate("pubchem", "Patent", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/patent/1"),
      querySelect: [ { title: literal("Novel compound") }, {
            title: literal("Novel compound"),
            date: literal("2023-05-17T00:00:00Z", namedNode("http://www.w3.org/2001/XMLSchema#dateTime")),
            number: literal("US1234567"),
          }, ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/patent/1">Novel compound</a>',
    );
    expect(result.html).toContain("<small>Patent US1234567 (2023)</small>");
  });

  it("renders the term value without details when no data is found", async () => {
    const result = await renderTemplate("pubchem", "Patent", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/patent/1"),
      querySelect: [ undefined, undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/patent/1">http://rdf.ncbi.nlm.nih.gov/pubchem/patent/1</a>',
    );
    expect(result.html).not.toContain("<small>");
  });

  it("renders the title without details when only the title is found", async () => {
    const result = await renderTemplate("pubchem", "Patent", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/patent/1"),
      querySelect: [ { title: literal("Novel compound") }, undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/patent/1">Novel compound</a>',
    );
    expect(result.html).not.toContain("<small>");
  });
});
