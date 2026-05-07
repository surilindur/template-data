import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/mesh/inline/Mesh.eta", () => {
  it("renders the label with its type link", async () => {
    const html = await renderTemplate("mesh", "Mesh", {
      term: namedNode("http://id.nlm.nih.gov/mesh/D009885"),
      querySelect: [
        { label: literal("Antineoplastic Agents") },
        { type: namedNode("http://purl.obolibrary.org/obo/MESH_C01"), label: literal("Chemical") },
      ],
    });

    expect(html).toContain(
      '<a rel="external" href="http://id.nlm.nih.gov/mesh/D009885" target="_blank" title="opens in new tab">Antineoplastic Agents</a>',
    );
    expect(html).toContain(
      '<a rel="external" href="http://purl.obolibrary.org/obo/MESH_C01" target="_blank" title="opens in new tab">Chemical</a>',
    );
  });

  it("renders the term value without a type link when no data is found", async () => {
    const html = await renderTemplate("mesh", "Mesh", {
      term: namedNode("http://id.nlm.nih.gov/mesh/D009885"),
      querySelect: [undefined, undefined],
    });

    expect(html).toContain(
      '<a rel="external" href="http://id.nlm.nih.gov/mesh/D009885" target="_blank" title="opens in new tab">http://id.nlm.nih.gov/mesh/D009885</a>',
    );
    expect(html).not.toContain("<small>");
  });
});
