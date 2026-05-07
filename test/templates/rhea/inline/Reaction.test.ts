import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/rhea/inline/Reaction.eta", () => {
  it("renders the equation and accession when data is found", async () => {
    const html = await renderTemplate("rhea", "Reaction", {
      term: namedNode("http://rdf.rhea-db.org/RHEA:12345"),
      querySelect: [
        {
          accession: literal("RHEA:12345"),
          equation: literal('<img src="https://rhea.example.com/RHEA-12345.png" alt="">'),
        },
      ],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.rhea-db.org/RHEA:12345" target="_blank" title="opens in new tab"><img src="https://rhea.example.com/RHEA-12345.png" alt=""></a>',
    );
    expect(html).toContain("<small> RHEA:12345</small>");
  });

  it("renders the term value when no data is found", async () => {
    const html = await renderTemplate("rhea", "Reaction", {
      term: namedNode("http://rdf.rhea-db.org/RHEA:12345"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.rhea-db.org/RHEA:12345" target="_blank" title="opens in new tab">http://rdf.rhea-db.org/RHEA:12345</a>',
    );
    expect(html).not.toContain("<small>");
  });
});
