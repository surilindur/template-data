import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm, literalCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/chebi/inline/Compound.eta",
  import.meta.url,
);

const TERM_VALUE = "http://purl.obolibrary.org/obo/CHEBI_12345";
const IMAGE_URL = "https://idsm.elixir-czech.cz/chemweb/chebi/compound/svg?id=12345";

describe("chebi/inline/Compound.eta", () => {
  it("renders a link with the term value when no name exists and nothing is deprecated", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain(`<a href="${TERM_VALUE}">`);
    expect(html).toContain(TERM_VALUE);
    expect(html).not.toContain("<s>");
    expect(html).not.toContain("<object");
  });

  it("displays the name from querySelect when available", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[{ name: literalCell("Aspirin") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain("Aspirin");
  });

  it("wraps the label in <s> when the term is deprecated", async () => {
    const context = buildContext({ term: namedTerm(TERM_VALUE), askValues: [true] });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain("<s>");
    expect(html).toContain("</s>");
    expect(html).not.toContain("<object");
  });

  it("includes an SVG object when structures exist", async () => {
    const context = buildContext({ term: namedTerm(TERM_VALUE), askValues: [false, true] });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(`<object type="image/svg+xml" data="${IMAGE_URL}"></object>`);
  });

  it("does not include an SVG object when no structures exist", async () => {
    const context = buildContext({ term: namedTerm(TERM_VALUE), askValues: [false, false] });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).not.toContain("<object");
  });

  it("short-circuits structure check when term is deprecated", async () => {
    const context = buildContext({ term: namedTerm(TERM_VALUE), askValues: [true] });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    // Only one call to queryAsk (for deprecation), structuresExist is skipped
    expect(context.queryAsk).toHaveBeenCalledTimes(1);
    expect(html).not.toContain("<object");
  });

  it("computes imageUrl by extracting CHEBI number from the term value", async () => {
    const context = buildContext({ term: namedTerm(TERM_VALUE), askValues: [false, true] });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(IMAGE_URL);
  });

  it("renders a complete span with anchor element", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain("<span>");
    expect(html).toContain("</span>");
    expect(html).toContain(`<a href="${TERM_VALUE}">`);
    expect(html).toContain("</a>");
  });

  it("falls back to term.value in link text when querySelect returns no rows", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    // name is undefined, so `name?.value ?? term.value` → term.value
    expect(html).toContain(TERM_VALUE);
  });
});
