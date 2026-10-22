import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm, literalCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/chembl/inline/BioComponent.eta",
  import.meta.url,
);
const TERM_VALUE = "http://rdf.ebi.ac.uk/resource/bio_component/12345";

describe("chembl/inline/BioComponent.eta", () => {
  it("links to the term with its description when available", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[{ description: literalCell("A bio component") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain("A bio component");
  });

  it("falls back to the term value when no description exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain(TERM_VALUE);
  });
});
