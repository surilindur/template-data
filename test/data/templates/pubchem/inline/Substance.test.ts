import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm, literalCell, uriCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/pubchem/inline/Substance.eta",
  import.meta.url,
);
const TERM_VALUE = "http://rdf.ncbi.nlm.nih.gov/pubchem/substance/12345";
const COMPOUND_URI = "http://rdf.ncbi.nlm.nih.gov/pubchem/compound/CID67890";
const IMAGE_URL = "https://idsm.elixir-czech.cz/chemweb/pubchem/compound/svg?id=67890";

describe("pubchem/inline/Substance.eta", () => {
  it("renders a span with an anchor element and the label when available", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[{ label: literalCell("A substance") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain("<span>");
    expect(html).toContain("</span>");
    expect(html).toContain(`<a href="${TERM_VALUE}">`);
    expect(html).toContain("A substance");
  });

  it("falls back to the term value when no label exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain(`<a href="${TERM_VALUE}">`);
    expect(html).toContain(TERM_VALUE);
  });

  it("uses the compound name when a linked compound exists", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[], [{ compound: uriCell(COMPOUND_URI) }], [{ name: literalCell("Aspirin") }]],
      askValues: [false],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain("Aspirin");
  });

  it("includes an SVG object when the linked compound has structures", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[], [{ compound: uriCell(COMPOUND_URI) }], [{ name: literalCell("Aspirin") }]],
      askValues: [true],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(`<object type="image/svg+xml" data="${IMAGE_URL}"></object>`);
  });

  it("does not include an SVG object when the linked compound has no structures", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[], [{ compound: uriCell(COMPOUND_URI) }], [{ name: literalCell("Aspirin") }]],
      askValues: [false],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).not.toContain("<object");
  });

  it("skips compound resolution when no linked substance exists", async () => {
    const context = buildContext({ term: namedTerm(TERM_VALUE) });
    await renderTemplate(TEMPLATE_PATH, context);

    // Two querySelect calls (label + substance), but no third for the compound
    expect(context.querySelect).toHaveBeenCalledTimes(2);
    expect(context.queryAsk).not.toHaveBeenCalled();
  });
});
