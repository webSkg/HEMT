import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const routes = ["","/about","/about/our-story","/about/mission-vision","/about/our-team","/about/our-impact","/causes","/programs","/events","/resources","/gallery","/contact","/donate"];
  return routes.map((route) => ({url:`${base}${route}`,lastModified:new Date(),changeFrequency:"weekly",priority:route ? 0.7 : 1}));
}
