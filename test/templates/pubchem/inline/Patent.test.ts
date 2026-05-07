import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/inline/Patent.eta", () => {
  it("renders the title with its details", async () => {
    const html = await renderTemplate("pubchem", "Patent", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/patent/1"),
      querySelect: [
        { title: literal("Novel compound") },
        {
          title: literal("Novel compound"),
          date: literal(
            "2023-05-17T00:00:00Z",
            namedNode("http://www.w3.org/2001/XMLSchema#dateTime"),
          ),
          number: literal("US1234567"),
        },
      ],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/patent/1" target="_blank" title="opens in new tab">Novel compound</a>',
    );
    expect(html).toContain("<small>Patent US1234567 (2023)</small>");
  });

  it("renders the term value without details when no data is found", async () => {
    const html = await renderTemplate("pubchem", "Patent", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/patent/1"),
      querySelect: [undefined, undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/patent/1" target="_blank" title="opens in new tab">http://rdf.ncbi.nlm.nih.gov/pubchem/patent/1</a>',
    );
    expect(html).not.toContain("<small>");
  });

  it("renders the title without details when only the title is found", async () => {
    const html = await renderTemplate("pubchem", "Patent", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/patent/1"),
      querySelect: [{ title: literal("Novel compound") }, undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/patent/1" target="_blank" title="opens in new tab">Novel compound</a>',
    );
    expect(html).not.toContain("<small>");
  });
});
