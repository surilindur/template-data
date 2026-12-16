import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/mona/partial/Experiment.eta", () => {
  it("renders names and a structure when they exist", async () => {
    const html = await renderTemplate("mona", "Experiment", {
      term: namedNode("https://identifiers.org/research-space:RSC0000000001_EXP"),
      querySelectAll: [[{ name: literal("aspirin") }], [], []],
      queryAsk: [true],
      kind: "partial",
    });

    expect(html).toContain("<h1>");
    expect(html).toContain("Names:");
    expect(html).toContain("<span>aspirin</span>");
    expect(html).toContain(
      '<img src="https://idsm.elixir-czech.cz/chemweb/mona/compound/svg?id=research-space:RSC0000000001" alt="" aria-hidden="true">',
    );
    expect(html).toContain(
      '<div class="spectrum" data-source="https://idsm.elixir-czech.cz/chemweb/mona/compound/spectrum?id=research-space:RSC0000000001"></div>',
    );
    expect(html).not.toContain("<dt>Tags</dt>");
    expect(html).not.toContain("<h2>Parameters</h2>");
  });

  it("renders tags and parameters when present", async () => {
    const html = await renderTemplate("mona", "Experiment", {
      term: namedNode("https://identifiers.org/research-space:RSC0000000001_EXP"),
      querySelectAll: [
        [],
        [{ title: literal("retention time"), value: literal("3.5"), unit: literal("min") }],
        [{ value: literal("positive") }],
      ],
      queryAsk: [false],
      kind: "partial",
    });

    expect(html).toContain("<dt>Tags</dt>");
    expect(html).toContain("<dd><span>positive</span></dd>");
    expect(html).toContain("<h2>Parameters</h2>");
    expect(html).toContain("<dt>retention time</dt>");
    expect(html).toContain('<dd class="prewrap">3.5 min</dd>');
  });
});
