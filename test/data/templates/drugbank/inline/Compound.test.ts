import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm, literalCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/drugbank/inline/Compound.eta",
  import.meta.url,
);
const TERM_VALUE = "http://www.drugbank.ca/metabolites/DB12345";
const IMAGE_URL = "https://idsm.elixir-czech.cz/chemweb/drugbank/compound/svg?id=12345";

describe("drugbank/inline/Compound.eta", () => {
  it("renders a span with an anchor element and an SVG object", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain("<span>");
    expect(html).toContain("</span>");
    expect(html).toContain(`<a href="${TERM_VALUE}">`);
    expect(html).toContain(`<object type="image/svg+xml" data="${IMAGE_URL}"></object>`);
  });

  it("displays the label from querySelect when available", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[{ label: literalCell("Ibuprofen") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain("Ibuprofen");
  });

  it("falls back to the term value when no label exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain(TERM_VALUE);
  });

  it("computes imageUrl by extracting DB number from the term value", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain(IMAGE_URL);
  });
});
