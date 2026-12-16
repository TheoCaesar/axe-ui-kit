import { defineConfig } from "vitest/config";

// The core has no DOM, so tests run in plain Node.
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
