import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/uniprot/inline/Protein.eta", () => {
  it("renders the label with its organism name", async () => {
    const result = await renderTemplate("uniprot", "Protein", {
      term: namedNode("https://purl.uniprot.org/core/entry_P04637"),
      querySelect: [ {
            label: literal("BRCA1"),
            organism: namedNode("https://purl.uniprot.org/core/organism_9606"),
            organism_name: literal("Homo sapiens"),
          }, ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="https://purl.uniprot.org/core/entry_P04637">BRCA1</a>',
    );
    expect(result.html).toContain(
      '<a rel="external" href="https://purl.uniprot.org/core/organism_9606">Homo sapiens</a>',
    );
  });

  it("renders only the label when no organism is found", async () => {
    const result = await renderTemplate("uniprot", "Protein", {
      term: namedNode("https://purl.uniprot.org/core/entry_P04637"),
      querySelect: [ { label: literal("BRCA1") } ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="https://purl.uniprot.org/core/entry_P04637">BRCA1</a>',
    );
    expect(result.html).not.toContain("<small>");
  });

  it("renders the term value when no label is found", async () => {
    const result = await renderTemplate("uniprot", "Protein", {
      term: namedNode("https://purl.uniprot.org/core/entry_P04637"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="https://purl.uniprot.org/core/entry_P04637">https://purl.uniprot.org/core/entry_P04637</a>',
    );
  });
});
