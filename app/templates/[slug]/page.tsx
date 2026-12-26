import { designs, urlFor } from "../catalog";
import Preview from "../Preview";
import { Book } from "../../links";
import { meta } from "../../seo";
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => designs.map(({ slug }) => ({ slug }));
async function get({ params }: Props) {
  const { slug } = await params;
  return designs.find((d) => d.slug === slug)!;
}
export async function generateMetadata(props: Props) {
  const d = await get(props);
  return meta(
    "/templates/" + d.slug + "/",
    d.name + " " + d.type + " template for a " + d.role.toLowerCase(),
    d.tip,
  );
}
export default async function Detail(props: Props) {
  const d = await get(props),
    group = designs.filter((x) => x.type === d.type),
    other = group[(group.indexOf(d) + 1) % group.length];
  return (
    <Book>
      <small>
        {d.type}　 /　 {d.role}
      </small>
      <h1>{d.name}</h1>
      <div className="pair">
        <div>
          <h2>{d.resume ? "Sample achievement" : "Project opening"}</h2>
          <blockquote>{d.example}</blockquote>
          <p>{d.tip}</p>
          <a className="use" href={d.href}>
            Use {d.name} →
          </a>
          <p>
            <a href={d.resume ? "/tools/#bullet" : "/career/demo/"}>
              {d.resume ? "Draft a bullet" : "Plan a public demo"}
            </a>
          </p>
        </div>
        <figure>
          {d.resume ? (
            <div className="gallery">
              <div>
                <Preview t={d.id} />
              </div>
            </div>
          ) : (
            <img
              src={"/shots/" + d.id + ".jpg"}
              alt={d.name + " " + d.type + " design"}
            />
          )}
          <figcaption>Studio preview with fictional data</figcaption>
        </figure>
      </div>
      <p>
        Compare with{" "}
        <a href={urlFor(designs.indexOf(other))}>
          {other.name} for {other.role.toLowerCase()} work
        </a>{" "}
        or <a href="/templates/">browse all designs</a>.
      </p>
    </Book>
  );
}
