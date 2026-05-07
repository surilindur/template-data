import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/isdb/partial/Experiment.eta", () => {
  it("renders the structure image and MS chart without tags when none are found", async () => {
    const html = await renderTemplate("isdb", "Experiment", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/72638_EXP"),
      querySelectAll: [[], []],
      kind: "partial",
    });

    expect(html).toContain(
      '<img src="https://idsm.elixir-czech.cz/chemweb/isdb/compound/svg?id=72638" alt="" aria-hidden="true">',
    );
    expect(html).toContain(
      '<div class="spectrum" data-source="https://idsm.elixir-czech.cz/chemweb/isdb/compound/spectrum?id=72638"></div>',
    );
    expect(html).not.toContain("<dt>Tags</dt>");
  });

  it("renders tags when present", async () => {
    const html = await renderTemplate("isdb", "Experiment", {
      term: namedNode("https://idsm.elixir-czech.cz/rdf/isdb/72638_EXP"),
      querySelectAll: [[], [{ value: literal("positive") }]],
      kind: "partial",
    });

    expect(html).toContain("<dt>Tags</dt>");
    expect(html).toContain("<dd><span>positive</span></dd>");
  });
});
