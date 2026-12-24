import { bindings, defineConfig, defineWorker } from "cf/config";

/** The assistant's secrets, stored on Cloudflare for the live site only. */
const liveSecrets = {
  OPENROUTER_API_KEY: bindings.secret(),
  UPSTASH_REDIS_REST_TOKEN: bindings.secret(),
  UPSTASH_REDIS_REST_URL: bindings.secret(),
};

/** Stand-ins, so a preview starts without them. Its assistant is off. */
const previewSecrets = {
  OPENROUTER_API_KEY: bindings.text("not-set-in-previews"),
  UPSTASH_REDIS_REST_TOKEN: bindings.text("not-set-in-previews"),
  UPSTASH_REDIS_REST_URL: bindings.text("https://preview.invalid"),
};

export default defineConfig(({ isPreview }) => ({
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
      ...(isPreview ? previewSecrets : liveSecrets),
      ASSETS: bindings.assets(),
      ENABLE_AI_CHAT: bindings.text(isPreview ? "false" : "true"),
      OPENROUTER_MODEL: bindings.text("nvidia/nemotron-3.5-lightning:free"),
    },
    name: "g14o-docs",
    previewUrls: true,
    workersDev: false,
  }),
}));
