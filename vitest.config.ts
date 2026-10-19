import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      provider: "istanbul",
      include: ["src/**/*.ts", "bin/**/*.ts"],
      thresholds: {
        lines: 100,
        autoUpdate: true,
        branches: 100,
        functions: 100,
        perFile: true,
        statements: 100,
      },
    },
    projects: [
      {
        test: {
          name: "node",
          environment: "node",
          include: ["test/**/*.test.ts"],
        },
      },
    ],
  },
});
