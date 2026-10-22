import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm, literalCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/pubchem/inline/CompoundDescriptor.eta",
  import.meta.url,
);
const TERM_VALUE = "http://rdf.ncbi.nlm.nih.gov/pubchem/descriptor/compound/12345";

describe("pubchem/inline/CompoundDescriptor.eta", () => {
  it("combines the value and unit into the link label when both exist", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[{ value: literalCell("350"), unit: literalCell("g/mol") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain("350 g/mol");
  });

  it("renders only the value when no unit exists", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[{ value: literalCell("1.5") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain("1.5");
    expect(html).not.toContain("g/mol");
  });

  it("renders an empty label when no data exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    // `${''} ${''}`.trim() → '' — the `?? term.value` never triggers since '' is not nullish
    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}"></a>`);
  });
});
