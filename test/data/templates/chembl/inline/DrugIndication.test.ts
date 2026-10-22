import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm, literalCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/chembl/inline/DrugIndication.eta",
  import.meta.url,
);
const TERM_VALUE = "http://rdf.ebi.ac.uk/resource/drug_indication/12345";

describe("chembl/inline/DrugIndication.eta", () => {
  it("links to the term with its mesh heading when available", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[{ mesh: literalCell("Treatment of hypertension") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain("Treatment of hypertension");
  });

  it("falls back to the term value when no mesh heading exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain(TERM_VALUE);
  });
});
