import { describe, expect, it } from "vitest";
import { namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/chembl/inline/DrugIndication.eta", () => {
  it("renders the term with its mesh heading", async () => {
    const html = await renderTemplate("chembl", "DrugIndication", {
      term: namedNode("http://rdf.ebi.ac.uk/resources/data/chembl/drug_indication/CHEMBL123"),
      querySelect: [{ mesh: namedNode("http://id.nlm.nih.gov/mesh/D009885") }],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ebi.ac.uk/resources/data/chembl/drug_indication/CHEMBL123" target="_blank" title="opens in new tab">http://id.nlm.nih.gov/mesh/D009885</a>',
    );
  });

  it("renders the term value when no mesh heading is found", async () => {
    const html = await renderTemplate("chembl", "DrugIndication", {
      term: namedNode("http://rdf.ebi.ac.uk/resources/data/chembl/drug_indication/CHEMBL123"),
      querySelect: [undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="http://rdf.ebi.ac.uk/resources/data/chembl/drug_indication/CHEMBL123" target="_blank" title="opens in new tab">http://rdf.ebi.ac.uk/resources/data/chembl/drug_indication/CHEMBL123</a>',
    );
  });
});
