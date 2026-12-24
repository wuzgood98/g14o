import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

export const revalidate = false;

export default function robots(): MetadataRoute.Robots {
  const base = siteConfig.baseUrl;
  return {
    rules: {
      allow: "/",
      userAgent: "*",
      disallow: "/api/",
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
