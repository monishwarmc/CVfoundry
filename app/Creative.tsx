import { arrange, contrast } from "./print";
import { blocks } from "./io";
import type { Profile, Design } from "./model";
export default function Creative({
  p,
  keys,
  theme: t,
  settings: d,
  color: c,
}: {
  p: Profile;
  keys: string[];
  theme: number;
  settings: Design;
  color: string;
}) {
  const { body, side, name, role, initials, contact, split } = arrange(
    blocks(p, keys),
    t,
  );
  const badge =
    d.resumePhoto && p.info.Photo ? (
      <img
        alt="Portrait"
        src={p.info.Photo}
        style={{
          width: d.photoSize / 5.95 + "cqw",
          borderRadius: d.round ? "50%" : 0,
        }}
      />
    ) : (
      <div className="initials" style={{ fontSize: d.photoSize / 12 + "cqw" }}>
        {initials}
      </div>
    );
  const render = (a: typeof body) =>
    a.map(({ type, s }, i) => (
      <div key={i} className={type}>
        {s}
      </div>
    ));
  const caption = (
    <div className="bio">
      <div className="name">{name}</div>
      <div className="role">{role}</div>
      {!split && <div className="contact">{contact}</div>}
    </div>
  );
  return (
    <div
      className={"designed d" + t}
      style={{ "--opposite": contrast(c) } as React.CSSProperties}
    >
      {(!split || t === 16) && (
        <div className="banner">
          {badge}
          {caption}
        </div>
      )}
      <div className="columns">
        {split && (
          <div className="rail">
            {t !== 16 && badge}
            <div className="contact">{contact.replace(/\s*\|\s*/g, "\n")}</div>
            {render(side)}
          </div>
        )}
        <div className="story">
          {split && t !== 16 && caption}
          {render(body)}
        </div>
      </div>
    </div>
  );
}
