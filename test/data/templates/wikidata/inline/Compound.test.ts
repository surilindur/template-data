import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm, literalCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/wikidata/inline/Compound.eta",
  import.meta.url,
);
const TERM_VALUE = "http://www.wikidata.org/entity/Q12345";
const IMAGE_URL = "https://idsm.elixir-czech.cz/chemweb/wikidata/compound/svg?id=12345";

describe("wikidata/inline/Compound.eta", () => {
  it("renders a span with an anchor element", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain("<span>");
    expect(html).toContain("</span>");
    expect(html).toContain(`<a href="${TERM_VALUE}">`);
  });

  it("displays the label from querySelect when available", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[{ label: literalCell("Aspirin") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain("Aspirin");
  });

  it("falls back to the term value when no label exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain(TERM_VALUE);
  });

  it("includes an SVG object when structures exist", async () => {
    const context = buildContext({ term: namedTerm(TERM_VALUE), askValues: [true] });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(`<object type="image/svg+xml" data="${IMAGE_URL}"></object>`);
  });

  it("does not include an SVG object when no structures exist", async () => {
    const context = buildContext({ term: namedTerm(TERM_VALUE), askValues: [false] });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).not.toContain("<object");
  });

  it("computes imageUrl by extracting the Q id from the term value", async () => {
    const context = buildContext({ term: namedTerm(TERM_VALUE), askValues: [true] });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(IMAGE_URL);
  });
});
