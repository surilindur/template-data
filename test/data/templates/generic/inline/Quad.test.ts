import type * as RDF from "@rdfjs/types";
import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/generic/inline/Quad.eta", () => {
  it("renders the visualisation of each term in the quad", async () => {
    const subject = namedNode("http://example.com/subject");
    const predicate = namedNode("http://example.com/predicate");
    const object = literal("hello world");
    // The Quad template expects a quad-like term exposing subject, predicate and object.
    const result = await renderTemplate("generic", "Quad", {
      term: { subject, predicate, object },
      visualiseTerm: new Map<RDF.Term, string>([
        [subject, "<i>http://example.com/subject</i>"],
        [predicate, "<i>http://example.com/predicate</i>"],
        [object, "<i>hello world</i>"],
      ]),
    } as Parameters<typeof renderTemplate>[1]);

    expect(result.html).toContain('<span class="triple-term">');
    expect(result.html).toContain("<i>http://example.com/subject</i>");
    expect(result.html).toContain("<i>http://example.com/predicate</i>");
    expect(result.html).toContain("<i>hello world</i>");
  });
});
