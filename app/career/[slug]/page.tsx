import { articles } from "../articles";
import { Book } from "../../links";
import { meta } from "../../seo";
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => articles.map(([slug]) => ({ slug }));
async function get({ params }: Props) {
  const { slug } = await params;
  return articles.find((a) => a[0] === slug)!;
}
export async function generateMetadata(props: Props) {
  const [slug, title, desc] = await get(props);
  return meta("/career/" + slug + "/", title, desc);
}
export default async function Guide(props: Props) {
  const article = await get(props),
    [slug, title, desc, ...parts] = article,
    next = articles[(articles.indexOf(article) + 1) % articles.length];
  return (
    <Book>
      <small>CVfoundry　 /　 FICTIONAL CASE STUDY</small>
      <h1>{title}</h1>
      <blockquote>{desc}</blockquote>
      {[0, 2, 4].map((i) => (
        <section key={i}>
          <h2>{parts[i]}</h2>
          <p>{parts[i + 1]}</p>
        </section>
      ))}
      <a
        className="use"
        href={
          slug === "interview"
            ? "/tools/#story"
            : slug === "demo" || slug === "reading"
              ? "/templates/"
              : "/tools/#bullet"
        }
      >
        {slug === "demo" || slug === "reading"
          ? "Compare templates"
          : "Open the worksheet"}{" "}
        →
      </a>
      <p>
        Next　<a href={"/career/" + next[0] + "/"}>{next[1]}</a>
      </p>
    </Book>
  );
}
