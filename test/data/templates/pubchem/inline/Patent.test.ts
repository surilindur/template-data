import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm, literalCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/pubchem/inline/Patent.eta",
  import.meta.url,
);
const TERM_VALUE = "http://rdf.ncbi.nlm.nih.gov/pubchem/patent/12345";
const DATA_ROW = {
  title: literalCell("A novel compound"),
  date: literalCell("2023-06-15"),
  number: literalCell("US1234567"),
};

describe("pubchem/inline/Patent.eta", () => {
  it("uses the title and renders patent details when full data exists", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[DATA_ROW], [DATA_ROW]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain("A novel compound");
    expect(html).toContain("<small>Patent US1234567 (2023)</small>");
  });

  it("renders only the title from the first query when no full data exists", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[{ title: literalCell("A novel compound") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain("A novel compound");
    expect(html).not.toContain("<small>");
  });

  it("falls back to the term value when no title or data exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain(TERM_VALUE);
  });
});
