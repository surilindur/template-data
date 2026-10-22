import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm, literalCell, uriCell } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/isdb/inline/TypedDescriptor.eta",
  import.meta.url,
);
const TERM_VALUE = "https://idsm.elixir-czech.cz/rdf/isdb/descriptor-12345";
const TYPE_VALUE = "http://semanticscience.org/resource/SIO_000300";

describe("isdb/inline/TypedDescriptor.eta", () => {
  it("links to the term with its type label when available", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [
        [{ label: literalCell("A descriptor") }],
        [{ type: uriCell(TYPE_VALUE), label: literalCell("Descriptor value") }],
      ],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain("A descriptor");
  });

  it("falls back to the term value when no label exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">`);
    expect(html).toContain(TERM_VALUE);
  });

  it("renders the type link inside a small element when type data exists", async () => {
    const context = buildContext({
      term: namedTerm(TERM_VALUE),
      selectRows: [[], [{ type: uriCell(TYPE_VALUE), label: literalCell("Descriptor value") }]],
    });
    const html = await renderTemplate(TEMPLATE_PATH, context);

    expect(html).toContain("<small>");
    expect(html).toContain(`<a rel="external" href="${TYPE_VALUE}">Descriptor value</a>`);
    expect(html).toContain("</small>");
  });

  it("omits the small element when no type data exists", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).not.toContain("<small>");
  });
});
