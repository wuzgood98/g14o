import { notFound } from "next/navigation";
import { getLLMText } from "@/lib/get-llm-text";
import { source } from "@/lib/source";

export const revalidate = false;

const MARKDOWN_EXTENSION = /\.md$/;

export async function GET(
  _req: Request,
  { params }: RouteContext<"/llms.mdx/[...slug]">
) {
  const { slug } = await params;
  const page = source.getPage(
    slug.map((part) => part.replace(MARKDOWN_EXTENSION, ""))
  );
  if (!page) {
    notFound();
  }

  return new Response(await getLLMText(page), {
    headers: {
      "Content-Type": "text/markdown",
    },
  });
}

/**
 * Saved with `.md` on the end: without it, a page that has pages under it
 * would need a file and a folder with the same name.
 */
export function generateStaticParams() {
  return source
    .generateParams()
    .filter((params) => params.slug.length > 0)
    .map(({ slug }) => ({
      slug: [...slug.slice(0, -1), `${slug.at(-1)}.md`],
    }));
}
