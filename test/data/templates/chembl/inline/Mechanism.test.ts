import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm, literalCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/chembl/inline/Mechanism.eta",
  import.meta.url,
);
const TERM_VALUE = "http://rdf.ebi.ac.uk/resource/mechanism/12345";

describe("chembl/inline/Mechanism.eta", () => {
  it("links to the term with its mechanism description when available", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[{ description: literalCell("Inhibits CYP3A4") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain("Inhibits CYP3A4");
  });

  it("falls back to the term value when no mechanism description exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain(TERM_VALUE);
  });
});
