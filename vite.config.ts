import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { DevToolsVite } from "@effect/ui-devtools/node";
import tailwindcss from "@tailwindcss/vite";

// Alchemy runs Vite for the Website Worker (`Cloudflare.Website.Vite` in
// src/platform/cloudflare/stack.ts) and layers its Cloudflare integration on top of this config,
// in both `alchemy dev` and `alchemy deploy`.
export default defineConfig({
  // Serve under a path prefix when BASE_PATH is set (see src/platform/cloudflare/stack.ts).
  base: process.env.BASE_PATH ?? "/",
  // DevToolsVite starts the Effect UI DevTools MCP server on 127.0.0.1:4774 under `vite dev`
  // only; `src/ui/entry.ts` mounts the matching overlay in development builds.
  plugins: [DevToolsVite.plugin(), tailwindcss()],
  optimizeDeps: { entries: ["src/ui/entry.ts"], include: ["effect", "effect/http"] },
  resolve: {
    alias: { "@/": fileURLToPath(new URL("./src/ui/", import.meta.url)) },
    dedupe: ["effect"],
  },
  server: { watch: { ignored: ["**/.alchemy/**", "**/repos/**"] } },
});
