import { host } from "./seo";
import { articles } from "./career/articles";
import { designs, urlFor } from "./templates/catalog";
export const dynamic = "force-static";
export default function sitemap() {
  return [
    "/",
    "/templates/",
    "/career/",
    "/tools/",
    "/guides/",
    "/about/",
    "/privacy/",
    "/terms/",
    "/contact/",
    ...articles.map(([id]) => "/career/" + id + "/"),
    ...designs.map((_, i) => urlFor(i)),
  ].map((path) => ({ url: host + path }));
}
