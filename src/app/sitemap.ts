import { site } from "@/content";
export const dynamic = "force-static";
export default function sitemap() {
  return [{ url: site + "/", priority: 1 }];
}
