import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const folders = "{app,components,lib}";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // The same "@/..." imports as in tsconfig.json.
      "@": fileURLToPath(new URL("./", import.meta.url)),
      // The real package throws outside a Next.js server build. This is the empty file Next.js uses on the server.
      "server-only": fileURLToPath(new URL("./node_modules/server-only/empty.js", import.meta.url)),
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "server",
          environment: "node",
          include: [`${folders}/**/*.test.ts`],
        },
      },
      {
        extends: true,
        test: {
          name: "components",
          environment: "jsdom",
          include: [`${folders}/**/*.test.tsx`],
          setupFiles: ["./vitest.setup.ts"],
        },
      },
    ],
  },
});
