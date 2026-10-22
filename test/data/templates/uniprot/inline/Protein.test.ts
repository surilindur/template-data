import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm, literalCell, uriCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/uniprot/inline/Protein.eta",
  import.meta.url,
);
const TERM_VALUE = "https://www.uniprot.org/uniprot/P12345";
const ORGANISM_URL = "http://purl.uniprot.org/taxonomy/9606";

describe("uniprot/inline/Protein.eta", () => {
  it("links to the term with its label when available", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[{ label: literalCell("Hemoglobin subunit alpha") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain("Hemoglobin subunit alpha");
  });

  it("falls back to the term value when no data exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain(TERM_VALUE);
  });

  it("renders the organism link inside a small element when available", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [
        [
          {
            label: literalCell("Hemoglobin subunit alpha"),
            organism: uriCell(ORGANISM_URL),
            organism_name: literalCell("Homo sapiens"),
          },
        ],
      ],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain("<small>");
    expect(html).toContain(`<a rel="external" href="${ORGANISM_URL}">Homo sapiens</a>`);
    expect(html).toContain("</small>");
  });

  it("omits the small element when no organism exists", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[{ label: literalCell("Hemoglobin subunit alpha") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).not.toContain("<small>");
  });
});
