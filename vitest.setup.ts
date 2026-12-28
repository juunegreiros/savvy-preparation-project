import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Testing Library clears the page by itself only when the test functions are global.
afterEach(cleanup);
