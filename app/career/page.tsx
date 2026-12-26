import { articles } from "./articles";
import { Book } from "../links";
import { meta } from "../seo";
export const metadata = meta(
  "/career/",
  "Career field guides",
  "Worked examples for first applications, career changes, resume checks, portfolio publishing and interview preparation.",
);
export default function Career() {
  return (
    <Book>
      <small>CVfoundry　 /　 FIELD NOTES</small>
      <h1>Make your work easier to see.</h1>
      {articles.map(([slug, title, desc], i) => (
        <a className="entry" key={slug} href={"/career/" + slug + "/"}>
          <small>0{i + 1}　↗</small>
          <h2>{title}</h2>
          <p>{desc}</p>
        </a>
      ))}
    </Book>
  );
}
