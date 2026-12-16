import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/mona/partial/Spectrum.eta", () => {
  it("renders the spectrum cell without splash or peaks when none exist", async () => {
    const html = await renderTemplate("mona", "Spectrum", {
      term: namedNode("https://identifiers.org/research-space:RSC0000000001_MS"),
      querySelectAll: [[], []],
      kind: "partial",
    });

    expect(html).toContain(
      '<div class="spectrum" data-source="https://idsm.elixir-czech.cz/chemweb/mona/compound/spectrum?id=research-space:RSC0000000001"></div>',
    );
    expect(html).not.toContain("<dt>Splash</dt>");
    expect(html).not.toContain("<h2>Annotated peaks</h2>");
  });

  it("renders splash visualisations and annotated peaks when present", async () => {
    const html = await renderTemplate("mona", "Spectrum", {
      term: namedNode("https://identifiers.org/research-space:RSC0000000001_MS"),
      querySelectAll: [
        [{ value: literal("splash") }],
        [{ position: literal("123.45"), annotation: literal("aspirin") }],
      ],
      kind: "partial",
    });

    expect(html).toContain("<dt>Splash</dt>");
    expect(html).toContain("<dd><span>splash</span></dd>");
    expect(html).toContain("<h2>Annotated peaks</h2>");
    expect(html).toContain("<dt>123.45</dt>");
    expect(html).toContain('<dd class="prewrap">aspirin</dd>');
  });
});
