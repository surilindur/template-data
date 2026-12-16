import type * as RDF from "@rdfjs/types";
import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/generic/inline/Triple.eta", () => {
  it("renders the visualisation of each term in the triple", async () => {
    const subject = namedNode("http://example.com/subject");
    const predicate = namedNode("http://example.com/predicate");
    const object = literal("hello world");

    const html = await renderTemplate("generic", "Triple", {
      term: { subject, predicate, object },
      visualiseTerm: new Map<RDF.Term, string>([
        [subject, "<i>http://example.com/subject</i>"],
        [predicate, "<i>http://example.com/predicate</i>"],
        [object, "<i>hello world</i>"],
      ]),
    });

    expect(html).toContain("<i>http://example.com/subject</i>");
    expect(html).toContain("<i>http://example.com/predicate</i>");
    expect(html).toContain("<i>hello world</i>");
  });
});
