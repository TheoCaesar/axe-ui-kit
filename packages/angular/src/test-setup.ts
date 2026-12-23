import { vi } from "vitest";

// The big components need more than the usual 5 seconds when everything is built at the same time.
vi.setConfig({ testTimeout: 20_000 });
