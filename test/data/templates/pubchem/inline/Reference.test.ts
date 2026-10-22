import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm, literalCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/pubchem/inline/Reference.eta",
  import.meta.url,
);
const TERM_VALUE = "http://rdf.ncbi.nlm.nih.gov/pubchem/reference/12345";
const DATA_ROW = {
  title: literalCell("A study of compounds"),
  date: literalCell("2020-01-01"),
  publication: literalCell("Journal X"),
};

describe("pubchem/inline/Reference.eta", () => {
  it("uses the title and renders the publication name with year when data exists", async () => {
    const context = buildContext({ term: namedTerm(TERM_VALUE), selectRows: [[DATA_ROW]] });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain("A study of compounds");
    expect(html).toContain("<small>Journal X, 2020</small>");
  });

  it("falls back to the term value when no data exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain(TERM_VALUE);
    expect(html).not.toContain("<small>");
  });
});
