import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm, literalCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/mona/inline/Experiment.eta",
  import.meta.url,
);
const TERM_VALUE = "https://idsm.elixir-czech.cz/rdf/mona/12345_EXP";
const IMAGE_URL = "https://idsm.elixir-czech.cz/chemweb/mona/compound/svg?id=12345";

describe("mona/inline/Experiment.eta", () => {
  it("renders a span with an anchor element", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain("<span>");
    expect(html).toContain("</span>");
    expect(html).toContain(`<a href="${TERM_VALUE}">`);
  });

  it("displays the name from querySelect when available", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[{ name: literalCell("Experiment B") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain("Experiment B");
  });

  it("falls back to the term value when no name exists", async () => {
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

  it("computes imageUrl by extracting the experiment id from the term value", async () => {
    const context = buildContext({ term: namedTerm(TERM_VALUE), askValues: [true] });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(IMAGE_URL);
  });
});
