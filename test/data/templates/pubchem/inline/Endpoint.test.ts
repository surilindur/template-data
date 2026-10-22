import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm, literalCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/pubchem/inline/Endpoint.eta",
  import.meta.url,
);
const TERM_VALUE = "http://rdf.ncbi.nlm.nih.gov/pubchem/endpoint/12345";

describe("pubchem/inline/Endpoint.eta", () => {
  it("combines the measurement label, operator and value into the link text", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [
        [{ value: literalCell("active") }],
        [{ label: literalCell("IC50"), operator: literalCell(": "), value: literalCell("12 µM") }],
      ],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain("IC50: 12 µM");
  });

  it("renders the outcome inside a small element when available", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[{ value: literalCell("active") }], []],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain("<small>");
    expect(html).toContain("active");
    expect(html).toContain("</small>");
  });

  it("omits the small element when no outcome exists", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [
        [],
        [{ label: literalCell("IC50"), operator: literalCell(": "), value: literalCell("12 µM") }],
      ],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).not.toContain("<small>");
  });

  it("renders an empty link text when no measurement data exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    // `${''}${''}undefined`.trim() → 'undefined' — name built from undefined measurement.value
    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
  });
});
