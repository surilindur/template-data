import { describe, it, expect, vi } from "vitest";
import * as oclif from "@oclif/core";

describe("bin/run.ts", () => {
  it("calls oclif execute with the module's directory", async () => {
    vi.spyOn(oclif, "execute").mockResolvedValue(undefined);
    await import("../../bin/run.ts");
    expect(oclif.execute).toHaveBeenCalledTimes(1);
    expect(oclif.execute).toHaveBeenNthCalledWith(1, { dir: expect.stringContaining("bin/run") });
  });
});
