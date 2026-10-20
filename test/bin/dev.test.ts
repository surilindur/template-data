import { describe, it, expect, vi } from "vitest";
import * as oclif from "@oclif/core";

describe("bin/run.ts", () => {
  it("calls oclif execute in development mode with the module's directory", async () => {
    vi.spyOn(oclif, "execute").mockResolvedValue(undefined);
    await import("../../bin/dev.ts");
    expect(oclif.execute).toHaveBeenCalledTimes(1);
    expect(oclif.execute).toHaveBeenNthCalledWith(1, {
      development: true,
      dir: expect.stringContaining("bin/dev"),
    });
  });
});
