import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/inline/Endpoint.eta", () => {
  it("renders the measurement with its outcome", async () => {
    const html = await renderTemplate("pubchem", "Endpoint", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/endpoints/AID1"),
      querySelect: [
        { value: literal("active") },
        { label: literal("IC50"), operator: literal(": "), value: literal("10 uM") },
      ],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/endpoints/AID1" target="_blank" title="opens in new tab">IC50: 10 uM</a>',
    );
    expect(html).toContain("<small>active</small>");
  });

  it("renders the term value without a measurement or outcome", async () => {
    const html = await renderTemplate("pubchem", "Endpoint", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/endpoints/AID1"),
      querySelect: [undefined, undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/endpoints/AID1" target="_blank" title="opens in new tab"></a>',
    );
    expect(html).not.toContain("<small>");
  });

  it("renders the measurement without a label when none is available", async () => {
    // The template looks up rdfs:label with OPTIONAL, so measurements can lack a label.
    const html = await renderTemplate("pubchem", "Endpoint", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/endpoints/AID1"),
      querySelect: [undefined, { operator: literal(": "), value: literal("10 uM") }],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/endpoints/AID1" target="_blank" title="opens in new tab">: 10 uM</a>',
    );
  });
});
