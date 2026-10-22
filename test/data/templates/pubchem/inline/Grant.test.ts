import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm, literalCell, uriCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/pubchem/inline/Grant.eta",
  import.meta.url,
);
const TERM_VALUE = "http://rdf.ncbi.nlm.nih.gov/pubchem/grant/12345";
const AGENCY_URL = "http://purl.org/cerif/frapo/agency-9606";

describe("pubchem/inline/Grant.eta", () => {
  it("links to the term with its grant number when available", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[{ number: literalCell("R01-23456") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain("R01-23456");
  });

  it("falls back to the term value when no grant number exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain(TERM_VALUE);
  });

  it("renders the agency link inside a small element when available", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [
        [],
        [{ uri: uriCell(AGENCY_URL), name: literalCell("National Institutes of Health") }],
      ],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain("<small>");
    expect(html).toContain(`<a rel="external" href="${AGENCY_URL}">National Institutes of Health</a>`);
    expect(html).toContain("</small>");
  });

  it("omits the small element when no agency exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).not.toContain("<small>");
  });
});
