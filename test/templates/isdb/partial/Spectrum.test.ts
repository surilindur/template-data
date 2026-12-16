import { describe, expect, it } from "vitest";
import { namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/isdb/partial/Spectrum.eta", () => {
  it("renders the spectrum element with its data source", async () => {
    const html = await renderTemplate("isdb", "Spectrum", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/72638_MS"),
      kind: "partial",
    });

    expect(html).toContain(
      '<div class="spectrum" data-source="https://idsm.elixir-czech.cz/chemweb/isdb/compound/spectrum?id=72638"></div>',
    );
  });
});
