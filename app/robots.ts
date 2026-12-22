import type { MetadataRoute } from "next";

// Private workspace: ask every search engine to stay out.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
