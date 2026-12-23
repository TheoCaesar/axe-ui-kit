import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// jsdom gives tests a fake browser DOM so components can render.
export default defineConfig({
  plugins: [react()],
  test: {
    // The biggest tests are slow while all packages build at the same time.
    testTimeout: 20_000,
    environment: "jsdom",
    include: ["src/**/*.test.tsx"],
  },
});
