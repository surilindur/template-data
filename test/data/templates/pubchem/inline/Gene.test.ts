import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm, literalCell, uriCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/pubchem/inline/Gene.eta",
  import.meta.url,
);
const TERM_VALUE = "http://rdf.ncbi.nlm.nih.gov/pubchem/gene/12345";
const ORGANISM_URL = "http://purl.uniprot.org/taxonomy/9606";

describe("pubchem/inline/Gene.eta", () => {
  it("combines the symbol and label into the link text when both exist", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [
        [{ label: literalCell("Tumor protein p53") }],
        [{ uri: uriCell("http://example.org/gene/BRCA1"), label: literalCell("BRCA1") }],
        [],
      ],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain("BRCA1 Tumor protein p53");
  });

  it("renders only the label when no symbol exists", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[{ label: literalCell("Tumor protein p53") }], [], []],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain("Tumor protein p53");
  });

  it("falls back to the term value when no symbol or label exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain(TERM_VALUE);
  });

  it("renders the organism link inside a small element when available", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[], [], [{ uri: uriCell(ORGANISM_URL), label: literalCell("Homo sapiens") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain("<small>");
    expect(html).toContain(`<a rel="external" href="${ORGANISM_URL}">Homo sapiens</a>`);
    expect(html).toContain("</small>");
  });

  it("omits the small element when no organism exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).not.toContain("<small>");
  });
});
