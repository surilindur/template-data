import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, literalTerm, literalCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/generic/inline/Literal.eta",
  import.meta.url,
);
const DATATYPE_VALUE = "http://www.w3.org/2001/XMLSchema#integer";
const term = literalTerm("42", DATATYPE_VALUE);

describe("generic/inline/Literal.eta", () => {
  it("renders the literal value inside a span", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term }));

    expect(html).toContain("<span>");
    expect(html).toContain("</span>");
    expect(html).toContain(">42<");
  });

  it("links to the datatype with its rdfs:label when available", async () => {
    const context = buildContext({
      term,
      selectRows: [[{ label: literalCell("integer") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(`<a rel="external" href="${DATATYPE_VALUE}">`);
    expect(html).toContain("integer");
  });

  it("falls back to the datatype value when no label exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term }));

    expect(html).toContain(`<a rel="external" href="${DATATYPE_VALUE}">`);
    expect(html).toContain(DATATYPE_VALUE);
  });

  it("renders the datatype link inside a small element", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term }));

    expect(html).toContain("<small>");
    expect(html).toContain("</small>");
  });
});
