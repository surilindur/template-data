import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/mona/partial/Submitter.eta", () => {
  it("renders the name, email and organisation when present", async () => {
    const html = await renderTemplate("mona", "Submitter", {
      term: namedNode("https://identifiers.org/research-space:RSC0000000001"),
      querySelect: [
        { name: literal("John Doe") },
        { name: literal("Example University") },
        { email: literal("mailto:john.doe@example.com") },
      ],
      kind: "partial",
    });

    expect(html).toContain("<h1>John Doe</h1>");
    expect(html).toContain(
      '<a rel="external" href="mailto:john.doe@example.com" title="opens in new tab">john.doe@example.com</a>',
    );
    expect(html).toContain("Example University");
  });

  it("renders empty cells when no values are found", async () => {
    const html = await renderTemplate("mona", "Submitter", {
      term: namedNode("https://identifiers.org/research-space:RSC0000000001"),
      querySelect: [undefined, undefined, undefined],
      kind: "partial",
    });

    expect(html).toContain("<h1></h1>");
    expect(html).not.toContain("<a rel=");
  });
});
