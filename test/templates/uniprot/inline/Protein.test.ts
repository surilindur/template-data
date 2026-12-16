import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/uniprot/inline/Protein.eta", () => {
  it("renders the label with its organism name", async () => {
    const html = await renderTemplate("uniprot", "Protein", {
      term: namedNode("https://purl.uniprot.org/core/entry_P04637"),
      querySelect: [
        { label: literal("BRCA1") },
        {
          organism: namedNode("https://purl.uniprot.org/core/organism_9606"),
          organism_name: literal("Homo sapiens"),
        },
      ],
    });

    expect(html).toContain(
      '<a rel="external" href="https://purl.uniprot.org/core/entry_P04637" target="_blank" title="opens in new tab">BRCA1</a>',
    );
    expect(html).toContain(
      '<a rel="external" href="https://purl.uniprot.org/core/organism_9606" target="_blank" title="opens in new tab">Homo sapiens</a>',
    );
  });

  it("renders only the label when no organism is found", async () => {
    const html = await renderTemplate("uniprot", "Protein", {
      term: namedNode("https://purl.uniprot.org/core/entry_P04637"),
      querySelect: [{ label: literal("BRCA1") }],
    });

    expect(html).toContain(
      '<a rel="external" href="https://purl.uniprot.org/core/entry_P04637" target="_blank" title="opens in new tab">BRCA1</a>',
    );
    expect(html).not.toContain("<small>");
  });

  it("renders the term value when no label is found", async () => {
    const html = await renderTemplate("uniprot", "Protein", {
      term: namedNode("https://purl.uniprot.org/core/entry_P04637"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="https://purl.uniprot.org/core/entry_P04637" target="_blank" title="opens in new tab">https://purl.uniprot.org/core/entry_P04637</a>',
    );
  });
});
