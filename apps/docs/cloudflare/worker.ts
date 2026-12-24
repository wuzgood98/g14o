/**
 * Serves the saved site, and does the few things that need a server: the
 * assistant, Markdown versions of pages, and old addresses. `next dev` does
 * the same in next.config.ts and the `.server.ts` files.
 */
import { isMarkdownPreferred } from "fumadocs-core/negotiation";
import { createChatHandler } from "@/lib/chat";
import { searchDocs } from "./search";

interface Env {
  readonly ASSETS: { fetch(request: Request | URL): Promise<Response> };
}

const OLD_DOCS_PATH = /^\/docs(?:\/|$)/;
const MARKDOWN_EXTENSION = /\.md$/;
const NOT_A_PAGE = /^\/(?:api|og|llms|_next|favicon|robots|sitemap)/;

const answerChat = createChatHandler(searchDocs);

/**
 * The rate limiter goes by the first address in `x-forwarded-for`, which a
 * visitor can fill in themselves. Cloudflare's own header can't be faked.
 */
function withRealAddress(request: Request): Request {
  const headers = new Headers(request.headers);
  headers.set("x-forwarded-for", headers.get("cf-connecting-ip") ?? "");
  return new Request(request, { headers });
}

/** The Markdown version of a page, or null when there is no such page. */
async function getMarkdown(url: URL, env: Env): Promise<Response | null> {
  const page = url.pathname.replace(MARKDOWN_EXTENSION, "");
  const file = await env.ASSETS.fetch(new URL(`/llms.mdx${page}.md`, url));

  if (!file.ok) {
    await file.body?.cancel();
    return null;
  }

  const response = new Response(file.body, file);
  response.headers.set("Content-Type", "text/markdown; charset=utf-8");
  response.headers.append("Vary", "Accept");
  return response;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === "/api/chat") {
      return request.method === "POST"
        ? await answerChat(withRealAddress(request))
        : new Response(null, { status: 405, headers: { Allow: "POST" } });
    }

    if (OLD_DOCS_PATH.test(pathname)) {
      const page = pathname.replace(OLD_DOCS_PATH, "");
      url.pathname = page === "" ? "/introduction" : `/${page}`;
      return Response.redirect(url.href, 308);
    }

    const isRead = request.method === "GET" || request.method === "HEAD";
    const isPage = pathname !== "/" && !NOT_A_PAGE.test(pathname);
    const wantsMarkdown =
      MARKDOWN_EXTENSION.test(pathname) || isMarkdownPreferred(request);

    if (isRead && isPage && wantsMarkdown) {
      const markdown = await getMarkdown(url, env);
      if (markdown) {
        return markdown;
      }
    }

    return await env.ASSETS.fetch(request);
  },
};
