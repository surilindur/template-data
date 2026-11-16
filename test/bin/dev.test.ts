import { describe, expect, it, vi } from "vitest";

const { executeMock } = vi.hoisted(() => ({ executeMock: vi.fn() }));

vi.mock("@oclif/core", () => ({
  execute: executeMock,
}));

describe("bin/dev.ts", () => {
  it("calls execute with development mode enabled and the script URL", async () => {
    await import("../../bin/dev.ts");

    expect(executeMock).toHaveBeenCalledTimes(1);
    const [options] = executeMock.mock.calls[0];
    expect(options.development).toBe(true);
    expect(options.dir).toMatch(/dev\.ts$/u);
  });
});
