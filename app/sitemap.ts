import type { MetadataRoute } from "next";

import { seo } from "@/lib/data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${seo.url}/`, lastModified: new Date() }];
}
