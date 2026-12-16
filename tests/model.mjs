import assert from "node:assert/strict";
import { sample, tailor, themes, sites } from "../app/model.ts";
const p = sample(),
  prior = JSON.stringify(p);
assert.equal(themes.length, 24);
assert.equal(sites.length, 32);
const custom = tailor(p, "CSS tokens analytics Rust");
assert.equal(custom.rows.Projects[0].Project, "Forma");
assert.equal(JSON.stringify(p), prior);
assert(!JSON.stringify(custom).includes("Rust"));
console.log("Template counts and tailoring checks passed");
import { picks, spatial, niches } from "../app/model.ts";
assert.equal(new Set(picks).size, sites.length);
assert.equal(niches.length, sites.length - 20);
assert.equal(picks.filter(spatial).length, 12);
assert.equal(new Set(themes).size, 24);
for (const n of picks) {
  assert(sites[n]);
  assert(
    (await import("node:fs")).statSync("public/shots/" + n + ".jpg").size >
      3000,
  );
}
