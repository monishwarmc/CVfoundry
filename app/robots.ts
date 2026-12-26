import { host } from "./seo";
export const dynamic = "force-static";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: host + "/sitemap.xml",
  };
}
