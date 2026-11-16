import { describe, expect, it } from "vitest";
import { namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/chembl/inline/DrugIndication.eta", () => {
  it("renders the term with its mesh heading", async () => {
    const result = await renderTemplate("chembl", "DrugIndication", {
      term: namedNode("http://rdf.ebi.ac.uk/resources/data/chembl/drug_indication/CHEMBL123"),
      querySelect: [ { mesh: namedNode("http://id.nlm.nih.gov/mesh/D009885") } ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ebi.ac.uk/resources/data/chembl/drug_indication/CHEMBL123">http://id.nlm.nih.gov/mesh/D009885</a>',
    );
  });

  it("renders the term value when no mesh heading is found", async () => {
    const result = await renderTemplate("chembl", "DrugIndication", {
      term: namedNode("http://rdf.ebi.ac.uk/resources/data/chembl/drug_indication/CHEMBL123"),
      querySelect: [ undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://rdf.ebi.ac.uk/resources/data/chembl/drug_indication/CHEMBL123">http://rdf.ebi.ac.uk/resources/data/chembl/drug_indication/CHEMBL123</a>',
    );
  });
});
