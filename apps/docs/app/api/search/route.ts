import { exportSearchIndex } from "@/lib/search/server";

export const revalidate = false;

/** The whole search index: the search box downloads it and searches in the browser. */
export const GET = exportSearchIndex;
