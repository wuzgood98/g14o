import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
      // Files that never need the Worker are sent without starting it.
      runWorkerFirst: ["/*", "!/_next/*", "!/og/*", "!/*.txt", "!/api/search"],
    },
    compatibilityDate: "2026-12-23",
    compatibilityFlags: ["nodejs_compat"],
    domains: ["docs.g14o.dev"],
    entrypoint: "./cloudflare/worker.ts",
    env: {
      ASSETS: bindings.assets(),
      ENABLE_AI_CHAT: bindings.text("true"),
      OPENROUTER_API_KEY: bindings.secret(),
      OPENROUTER_MODEL: bindings.text("nvidia/nemotron-3.5-lightning:free"),
      UPSTASH_REDIS_REST_TOKEN: bindings.secret(),
      UPSTASH_REDIS_REST_URL: bindings.secret(),
    },
    name: "g14o-docs",
    previewUrls: true,
    workersDev: false,
  }),
});
