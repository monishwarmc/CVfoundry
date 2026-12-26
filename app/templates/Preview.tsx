import { themes, sites, sample, order } from "../model";
import { accents, blocks } from "../io";
import Creative from "../Creative";
import { design } from "../model";
export default function Preview({ t }: { t: number }) {
  const key = t === 4 ? "Skills" : t === 5 ? "Education" : "Experience";
  const data = sample();
  data.info.Photo = "/demo.png";
  return (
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
          blocks(data, [key, ...order.filter((q) => q !== key)]).map(
            ({ s, type }, i) => (
              <div key={i} className={type}>
                {s}
              </div>
            ),
          )
        )}
      </article>
    </div>
  );
}
