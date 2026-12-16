const fs = require("fs");
for (const [src, dest] of Object.entries({
  "pdfmake/build/pdfmake.min.js": "pdfmake.min.js",
  "pdfmake/build/vfs_fonts.js": "vfs_fonts.js",
  "three/LICENSE": "THREE-LICENSE.txt",
}))
  fs.copyFileSync("node_modules/" + src, "public/" + dest);
const id = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
if (/^ca-pub-\d{16}$/.test(id || ""))
  fs.writeFileSync(
    "public/ads.txt",
    "google.com, " + id.slice(3) + ", DIRECT, f08c47fec0942fa0\n",
  );
else fs.rmSync("public/ads.txt", { force: true });
require("esbuild").buildSync({
  stdin: {
    contents:
      "import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';import * as THREE from 'three';\n(function(){\n" +
      fs.readFileSync("templates/scene.js", "utf8") +
      "\n" +
      fs.readFileSync("templates/walk.js", "utf8") +
      "\n})()",
    resolveDir: process.cwd(),
  },
  bundle: true,
  minify: true,
  outfile: "public/scene.js",
});
