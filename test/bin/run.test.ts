import { describe, expect, it, vi } from "vitest";

const { executeMock } = vi.hoisted(() => ({ executeMock: vi.fn() }));

vi.mock("@oclif/core", () => ({
  execute: executeMock,
}));

describe("bin/run.ts", () => {
  it("calls execute with the script URL and no development mode", async () => {
    await import("../../bin/run.ts");

    expect(executeMock).toHaveBeenCalledTimes(1);
    const [options] = executeMock.mock.calls[0];
    expect(options.development).toBeUndefined();
    expect(options.dir).toMatch(/run\.ts$/u);
  });
});
