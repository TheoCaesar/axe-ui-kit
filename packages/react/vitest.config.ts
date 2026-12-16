import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// jsdom gives tests a fake browser DOM so components can render.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.tsx"],
  },
});
