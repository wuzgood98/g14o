import { readFileSync } from "node:fs";
import path from "node:path";
import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig, type Plugin } from "vite";

const SITE = path.join(import.meta.dirname, "out");
const SEARCH_INDEX = "virtual:search-index";

/** Lets cloudflare/search.ts import the search index the site was saved with. */
function searchIndex(): Plugin {
  return {
    name: "search-index",
    resolveId: (id) => (id === SEARCH_INDEX ? `\0${SEARCH_INDEX}` : null),
    load(id) {
      if (id !== `\0${SEARCH_INDEX}`) {
        return null;
      }
      const json = readFileSync(path.join(SITE, "api/search"), "utf-8");
      return `export default JSON.parse(${JSON.stringify(json)});`;
    },
  };
}

/** Packs the site `next build` saved in `out` together with its Worker. */
export default defineConfig({
  plugins: [searchIndex(), cloudflare({ inspectorPort: false })],
  publicDir: SITE,
  resolve: { alias: { "@": import.meta.dirname } },
});
