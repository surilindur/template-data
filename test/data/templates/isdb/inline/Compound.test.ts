import { describe, it, expect } from "vitest";
import { buildContext, renderTemplate, namedTerm } from "../../../utils.ts";

const TEMPLATE_PATH = new URL(
  "../../../../../data/templates/isdb/inline/Compound.eta",
  import.meta.url,
);
const TERM_VALUE = "https://idsm.elixir-czech.cz/rdf/isdb/12345_CMPD";
const IMAGE_URL = "https://idsm.elixir-czech.cz/chemweb/isdb/compound/svg?id=12345";

describe("isdb/inline/Compound.eta", () => {
  it("renders a lazy image with the computed svg source", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain(`<img loading='lazy' data-source="${IMAGE_URL}">`);
  });

  it("links to the term with the extracted compound title", async () => {
    const html = await renderTemplate(TEMPLATE_PATH, buildContext({ term: namedTerm(TERM_VALUE) }));

    expect(html).toContain(`<a rel="external" href="${TERM_VALUE}">12345</a>`);
  });
});
