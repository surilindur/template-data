import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("data/templates/mesh/inline/Mesh.eta", () => {
  it("renders the label with its type link", async () => {
    const result = await renderTemplate("mesh", "Mesh", {
      term: namedNode("http://id.nlm.nih.gov/mesh/D009885"),
      querySelect: [ { label: literal("Antineoplastic Agents") }, { type: namedNode("http://purl.obolibrary.org/obo/MESH_C01"), label: literal("Chemical") }, ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://id.nlm.nih.gov/mesh/D009885">Antineoplastic Agents</a>',
    );
    expect(result.html).toContain(
      '<a rel="external" href="http://purl.obolibrary.org/obo/MESH_C01">Chemical</a>',
    );
  });

  it("renders the term value without a type link when no data is found", async () => {
    const result = await renderTemplate("mesh", "Mesh", {
      term: namedNode("http://id.nlm.nih.gov/mesh/D009885"),
      querySelect: [ undefined, undefined ],
    });

    expect(result.html).toContain(
      '<a rel="external" href="http://id.nlm.nih.gov/mesh/D009885">http://id.nlm.nih.gov/mesh/D009885</a>',
    );
    expect(result.html).not.toContain("<small>");
  });
});
