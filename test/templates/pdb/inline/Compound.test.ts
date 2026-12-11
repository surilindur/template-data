import { describe, expect, it } from "vitest";
import { namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pdb/inline/Compound.eta", () => {
  it("renders the term as a link to its PDB entry", async () => {
    const html = await renderTemplate("pdb", "Compound", {
      term: namedNode("https://identifiers.org/pdb-ccd/HEM"),
    });

    expect(html).toContain(
      '<a rel="external" href="https://www.ebi.ac.uk/pdbe-srv/pdbechem/chemicalCompound/show/HEM" target="_blank">https://identifiers.org/pdb-ccd/HEM</a>',
    );
  });

  it("renders the term as a link to its PDB entry when the ID contains digits", async () => {
    const html = await renderTemplate("pdb", "Compound", {
      term: namedNode("https://identifiers.org/pdb-ccd/C00123"),
    });

    expect(html).toContain(
      '<a rel="external" href="https://www.ebi.ac.uk/pdbe-srv/pdbechem/chemicalCompound/show/C00123" target="_blank">https://identifiers.org/pdb-ccd/C00123</a>',
    );
  });
});
