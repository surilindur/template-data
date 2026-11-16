import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/generic/inline/Literal.eta", () => {
  it("renders the value with a datatype link and label", async () => {
    const term = literal("10", namedNode("http://www.w3.org/2001/XMLSchema#string"));
    const result = await renderTemplate("generic", "Literal", {
      term,
      querySelect: [ { label: literal("string") } ],
    });

    expect(result.html).toContain("<span>10</span>");
    expect(result.html).toContain(
      '<a rel="external" href="http://www.w3.org/2001/XMLSchema#string">string</a>',
    );
  });

  it("renders the value with a datatype link when no label is found", async () => {
    const term = literal("42", namedNode("http://example.com/datatype"));
    const result = await renderTemplate("generic", "Literal", {
      term,
      querySelect: [ undefined ],
    });

    expect(result.html).toContain("<span>42</span>");
    expect(result.html).toContain(
      '<a rel="external" href="http://example.com/datatype">http://example.com/datatype</a>',
    );
  });

  it("renders the value with the default string datatype link when no label is found", async () => {
    // RDF literals always carry a datatype (xsd:string by default), so the template
    // renders the datatype link using the datatype IRI as the fallback label.
    const term = literal("hello");
    const result = await renderTemplate("generic", "Literal", { term, querySelect: [ undefined ] });

    expect(result.html).toContain("<span>hello</span>");
    expect(result.html).toContain(
      '<a rel="external" href="http://www.w3.org/2001/XMLSchema#string">http://www.w3.org/2001/XMLSchema#string</a>',
    );
  });
});
