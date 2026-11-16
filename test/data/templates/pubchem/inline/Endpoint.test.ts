import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/pubchem/inline/Endpoint.eta", () => {
  it("renders the measurement with its outcome", async () => {
    const result = await renderTemplate("pubchem", "Endpoint", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/endpoints/AID1"),
      querySelect: [ { value: literal("active") }, { label: literal("IC50"), operator: literal(": "), value: literal("10 uM") } ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/endpoints/AID1">IC50: 10 uM</a>',
    );
    expect(result.html).toContain("<small>active</small>");
  });

  it("renders the term value without a measurement or outcome", async () => {
    const result = await renderTemplate("pubchem", "Endpoint", {
      term: namedNode("http://rdf.ncbi.nlm.nih.gov/pubchem/endpoints/AID1"),
      querySelect: [ undefined, undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ncbi.nlm.nih.gov/pubchem/endpoints/AID1"></a>',
    );
    expect(result.html).not.toContain("<small>");
  });
});
