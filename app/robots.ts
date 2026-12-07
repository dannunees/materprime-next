import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/wp";
import { isProductionHost } from "@/lib/document";

export default function robots(): MetadataRoute.Robots {
  if (!isProductionHost()) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/wp-admin/", "/_mp-search/"] }],
    sitemap: `${SITE_URL}/sitemap_index.xml`,
  };
}
