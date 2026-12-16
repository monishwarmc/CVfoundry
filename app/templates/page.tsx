import { themes, sites, sample, order } from "../model";
import { accents, blocks } from "../io";
import Creative from "../Creative";
import { design } from "../model";
import Ad from "../guides/Ad";
export const metadata = {
  title: "Twenty-four resume examples and portfolio layouts | CVfoundry",
};
const notes = [
  "A centred contact block and traditional type work best with short links. Put your most recent role first and use a consistent month and year format.",
  "A strong left edge makes this layout easy to scan. Lead with impact, then explain what you did and who benefited.",
  "Use short role titles and a two-sentence summary. An early-career candidate can move education above experience in the editor.",
  "Start with scope and accountability. Include team size, ownership and outcomes only when you can substantiate them.",
  "Skills come first. Group tools by purpose and connect each important skill to a project or a professional achievement.",
  "Education comes first. Use the Additional section for publications, thesis details or conference presentations.",
  "Ribbon uses a coloured band for each section.",
  "Cobalt pairs a bold name with blue rules.",
  "Ledger uses a balanced, centred heading.",
  "Mono uses code-inspired section prefixes.",
  "Orchid highlights sections with geometric markers.",
  "Terra pairs a right-aligned header with italic accents.",
  "Mariner anchors contact details in a deep teal sidebar.",
  "Vermilion leads with a full-width portrait banner.",
  "Sage frames the portrait with an arch beside the career timeline.",
  "Bauhaus uses bold geometry and numbered sections.",
  "Iris combines a wide purple masthead with a light right rail.",
  "Gazette puts a centred portrait above a newspaper-style masthead.",
  "Healthcare \u00b7 cool mint sidebar and clinical section rules",
  "Architect \u00b7 right portrait and asymmetric border",
  "Engineering \u00b7 compact numbered headings and slate rail",
  "Legal \u00b7 framed ivory page and centred title",
  "Research \u00b7 a narrow reference column for credentials",
  "Fashion \u00b7 reversed masthead and bold colour bands",
];
export default function Templates() {
  const data = sample();
  data.info.Photo = "/demo.png";
  return (
    <main className="guide" style={{ maxWidth: 1100 }}>
      <a href="/">← Back to the editor</a>
      <h1 style={{ marginTop: 30 }}>Find your resume style</h1>
      <p>
        Compare the same fictional designer’s profile across twenty-four
        layouts. Choose a template for the information you need to highlight.
        Choose a photo layout or a traditional single column.
      </p>
      {[6, 7, 4, 5, 0, 1, 2, 3].map((g) => (
        <div key={g}>
          <div className="gallery">
            {themes.slice(g * 3, g * 3 + 3).map((x, j) => {
              const t = g * 3 + j,
                key = t === 4 ? "Skills" : t === 5 ? "Education" : "Experience";
              return (
                <div key={x}>
                  <h2>{x}</h2>
                  <div className="mat">
                    <article
                      className={"paper t" + t}
                      style={
                        {
                          "--accent": accents[t],
                          "--size": "1.85cqw",
                          minHeight: "141cqw",
                        } as React.CSSProperties
                      }
                    >
                      {t >= 12 ? (
                        <Creative
                          p={data}
                          keys={order}
                          settings={{ ...design, resumePhoto: true }}
                          theme={t}
                          color={accents[t]}
                        />
                      ) : (
                        blocks(data, [
                          key,
                          ...order.filter((q) => q !== key),
                        ]).map(({ s, type }, i) => (
                          <div key={i} className={type}>
                            {s}
                          </div>
                        ))
                      )}
                    </article>
                  </div>
                  <p>{notes[t]}</p>
                  <a href={"/?resume=" + t}>Try {x} →</a>
                </div>
              );
            })}
          </div>
          {(g === 6 || g === 2) && (
            <Ad
              slot={
                g === 6
                  ? process.env.NEXT_PUBLIC_ADSENSE_BANNER_SLOT
                  : process.env.NEXT_PUBLIC_ADSENSE_FEED_SLOT
              }
            />
          )}
        </div>
      ))}
      <h2>Choose a website to go with your resume</h2>
      {sites.map((s, j) => (
        <p key={j}>
          <a href={"/?portfolio=" + j}>{s} →</a>{" "}
          {
            [
              "Large serif headings and quiet colours give project descriptions room to breathe.",
              "Dark background, mint links and monospace text frame repositories and technical projects.",
              "Warm editorial styling and alternating card colours make this a good fit for a short collection of case studies.",
              "A structured timeline puts professional experience before projects.",
              "A miniature island with a rotating camera and signposts lets visitors jump to different sections.",
              "An interactive office connects your projects, education and skills with objects in the scene.",
              "A sunlit exhibition studio with original abstract prints.",
              "A neon atrium with sculptural lighting.",
              "An arched pavilion with a reflecting pool.",
              "A brass mechanical solar system.",
              "Pastel project tiles.",
              "Magazine typography and wide margins.",
              "Technical grid with monospaced text.",
              "A warm gradient and rounded panels.",
              "Bold type with high contrast.",
              "A botanical palette with organic curves.",
              "A record player, vinyl library and sound studio.",
              "A miniature alpine landscape with a red cabin and snow-covered peaks.",
              "An iridescent digital studio with responsive light.",
              "A high-contrast print portfolio with an animated masthead.",
              "Art and design \u00b7 walk through a modern sculpture museum",
              "Marine and travel \u00b7 explore a sunset pier",
              "Aerospace \u00b7 traverse a lunar research station",
              "Data science \u00b7 rotate a living 3D constellation",
              "Software \u00b7 a responsive star network",
              "Landscape design \u00b7 animated topographic lines",
              "Music \u00b7 layered sound waves",
              "Food and hospitality \u00b7 citrus cross sections",
              "Photography \u00b7 film strips and a sliding aperture",
              "Sports \u00b7 kinetic racing stripes",
              "Finance \u00b7 a flowing field of data points",
              "Wellness \u00b7 unfurling floral curves",
            ][j]
          }
        </p>
      ))}
      <a href="/guides/">Read the publishing guide and privacy information →</a>
    </main>
  );
}
