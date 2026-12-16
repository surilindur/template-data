import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      enabled: true,
      provider: "istanbul",
      reporter: "text",
      include: ["scripts/**/*.ts"],
      thresholds: {
        lines: 100,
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
