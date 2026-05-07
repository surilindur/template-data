import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/generic/inline/Literal.eta", () => {
  it("renders the value with a datatype link and label", async () => {
    const term = literal("10", namedNode("http://www.w3.org/2001/XMLSchema#string"));
    const html = await renderTemplate("generic", "Literal", {
      term,
      querySelect: [{ label: literal("string") }],
    });

    expect(html).toContain("<span>10</span>");
    expect(html).toContain(
      '<a rel="external" href="http://www.w3.org/2001/XMLSchema#string" target="_blank" title="opens in new tab">string</a>',
    );
  });

  it("renders the datatype IRI as the fallback label when no label is found", async () => {
    // RDF literals always carry a datatype (xsd:string by default), so the template
    // renders the datatype link using the datatype IRI as the fallback label.
    const term = literal("hello");
    const html = await renderTemplate("generic", "Literal", { term, querySelect: [undefined] });

    expect(html).toContain("<span>hello</span>");
    expect(html).toContain(
      '<a rel="external" href="http://www.w3.org/2001/XMLSchema#string" target="_blank" title="opens in new tab">http://www.w3.org/2001/XMLSchema#string</a>',
    );
  });
});
