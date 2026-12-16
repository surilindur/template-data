import { describe, expect, it } from "vitest";
import { literal, namedNode, renderTemplate } from "../../renderer.ts";

describe("templates/pubchem/partial/ConservedDomain.eta", () => {
  it("renders the title heading and abstract when present", async () => {
    const html = await renderTemplate("pubchem", "ConservedDomain", {
      term: namedNode("https://www.ncbi.nlm.nih.gov/Structure/cdd/cddsrv.cgi?uid=1456834"),
      querySelect: [
        { title: literal("short chain alcohol dehydrogenase") },
        { abstract: literal("This domain has enzymatic activity.") },
      ],
      kind: "partial",
    });

    expect(html).toContain("<h1> short chain alcohol dehydrogenase");
    expect(html).toContain(
      '<a rel="external" href="https://www.ncbi.nlm.nih.gov/Structure/cdd/cddsrv.cgi?uid=1456834" target="_blank" title="opens in new tab">PubChem</a>',
    );
    expect(html).toContain("<h2>Abstract</h2>");
    expect(html).toContain("<span>This domain has enzymatic activity.</span>");
  });

  it("falls back to the source URL when no values are found", async () => {
    const html = await renderTemplate("pubchem", "ConservedDomain", {
      term: namedNode("https://www.ncbi.nlm.nih.gov/Structure/cdd/cddsrv.cgi?uid=1456834"),
      querySelect: [undefined, undefined],
      kind: "partial",
    });

    expect(html).toContain(
      "<h1> https://www.ncbi.nlm.nih.gov/Structure/cdd/cddsrv.cgi?uid=1456834",
    );
    expect(html).not.toContain("<h2>Abstract</h2>");
  });
});
