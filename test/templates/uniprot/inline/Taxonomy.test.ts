import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/uniprot/inline/Taxonomy.eta", () => {
  it("renders the scientific name with its mnemonic", async () => {
    const html = await renderTemplate("uniprot", "Taxonomy", {
      term: namedNode("https://purl.uniprot.org/core/taxon_9606"),
      querySelect: [
        {
          scientific_name: literal("Homo sapiens"),
          mnemonic: literal("Human"),
        },
      ],
    });

    expect(html).toContain(
      '<a rel="external" href="https://purl.uniprot.org/core/taxon_9606" target="_blank" title="opens in new tab">Homo sapiens</a>',
    );
    expect(html).toContain("<small>Human</small>");
  });

  it("renders the term value when no data is found", async () => {
    const html = await renderTemplate("uniprot", "Taxonomy", {
      term: namedNode("https://purl.uniprot.org/core/taxon_9606"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="https://purl.uniprot.org/core/taxon_9606" target="_blank" title="opens in new tab">https://purl.uniprot.org/core/taxon_9606</a>',
    );
    expect(html).not.toContain("<small>");
  });
});
