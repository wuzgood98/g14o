import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const withMDX = createMDX();

/**
 * `next build` saves the site as plain files, which leaves out what needs a
 * server: files ending in `.server.ts`, rewrites and redirects. The live site
 * does those in cloudflare/worker.ts, so change both together.
 */
const liveConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
};

const developmentConfig: NextConfig = {
  reactStrictMode: true,
  pageExtensions: ["server.ts", "tsx", "ts"],
  rewrites() {
    return Promise.resolve([
      {
        source: "/:path*.md",
        destination: "/llms.mdx/:path*",
      },
    ]);
  },
  redirects() {
    return Promise.resolve([
      {
        source: "/docs",
        destination: "/introduction",
        permanent: true,
      },
      {
        source: "/docs/:path*",
        destination: "/:path*",
        permanent: true,
      },
    ]);
  },
};

export default function config(phase: string): NextConfig {
  return withMDX(
    phase === PHASE_DEVELOPMENT_SERVER ? developmentConfig : liveConfig
  );
}
