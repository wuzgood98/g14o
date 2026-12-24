import { createChatHandler } from "@/lib/chat";
import { searchDocs } from "@/lib/search/server";

/** For `next dev`. On the live site cloudflare/worker.ts answers this path. */
export const POST = createChatHandler(searchDocs);
