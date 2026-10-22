import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm, literalCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/pubchem/inline/Book.eta",
  import.meta.url,
);
const TERM_VALUE = "http://rdf.ncbi.nlm.nih.gov/pubchem/book/12345";

describe("pubchem/inline/Book.eta", () => {
  it("joins the title and publisher into the label when both exist", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [
        [{ title: literalCell("The Blue Book"), publisher: literalCell("Academic Press") }],
      ],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain("The Blue Book, Academic Press");
  });

  it("renders only the title when no publisher exists", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[{ title: literalCell("The Blue Book") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain("The Blue Book");
    expect(html).not.toContain(", ");
  });

  it("falls back to the term value when no data exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain(TERM_VALUE);
  });
});
