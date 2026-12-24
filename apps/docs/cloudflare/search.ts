/**
 * Searches the docs for the assistant, using the index `next build` saved.
 * lib/search/server.ts builds that index from every page, which is too much
 * work for a Worker, so this loads the finished one.
 */

import savedIndex from "virtual:search-index";
import { create, getByID, load, type RawData, search } from "@orama/orama";
import type { SortedResult } from "fumadocs-core/search";

const SECTIONS_PER_PAGE = 8;

interface IndexedText {
  breadcrumbs?: string[];
  content: string;
  id: string;
  type: SortedResult["type"];
  url: string;
}

// Loaded as the Worker starts, so no single question has to pay for it.
const index = create({ schema: { _: "string" }, language: "english" });
load(index, savedIndex as RawData);

function toResult({ breadcrumbs, content, id, type, url }: IndexedText) {
  return { breadcrumbs, content, id, type, url } satisfies SortedResult;
}

/** Pages that match, each followed by its best matching sections. */
export async function searchDocs(
  query: string,
  limit: number
): Promise<SortedResult[]> {
  const { groups = [] } = await search(index, {
    term: query,
    limit,
    properties: ["content"] as never,
    groupBy: {
      properties: ["page_id"] as never,
      maxResult: SECTIONS_PER_PAGE,
    },
  });

  const results: SortedResult[] = [];

  for (const { result, values } of groups) {
    const page = getByID(index, String(values[0])) as IndexedText | undefined;

    if (!page) {
      continue;
    }

    results.push(toResult(page));

    for (const { document } of result) {
      const text = document as unknown as IndexedText;

      if (text.type !== "page") {
        results.push(toResult(text));
      }
    }
  }

  return results.slice(0, limit);
}
