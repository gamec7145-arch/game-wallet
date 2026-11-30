// decode-assets.js — rebuilds the binary/text assets that cannot be pushed
// as single files (the push tool caps one file at ~180KB):
//   - public/fonts/*.ttf  from base64 chunks in scripts/fonts/
//     (name.ttf.part<N>.json, {name, part, parts, base64})
//   - public/art/*.svg    from text chunks in scripts/art/
//     (name.svg.part<N>.json, {name, part, parts, text})
// Runs as `npm run prebuild` before every build (Vercel included).
// Idempotent: skips files that already exist with the right size/content.
const fs = require("fs");
const path = require("path");

function decodeDir(dir, outDir, makeBuf) {
  fs.mkdirSync(outDir, { recursive: true });
  const byName = new Map();
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".json")) continue;
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    if (!byName.has(j.name)) byName.set(j.name, new Array(j.parts).fill(null));
    byName.get(j.name)[j.part] = j;
  }
  let made = 0, skipped = 0;
  for (const [name, chunks] of byName) {
    if (chunks.some((c) => c === null)) { console.error(`decode-assets: missing chunk for ${name}`); continue; }
    const buf = makeBuf(chunks);
    const dest = path.join(outDir, name);
    if (fs.existsSync(dest) && fs.statSync(dest).size === buf.length) { skipped++; continue; }
    fs.writeFileSync(dest, buf);
    made++;
  }
  return { made, skipped };
}

const fonts = decodeDir(
  path.join(__dirname, "fonts"),
  path.join(__dirname, "..", "public", "fonts"),
  (chunks) => Buffer.from(chunks.map((c) => c.base64).join(""), "base64")
);
const art = decodeDir(
  path.join(__dirname, "art"),
  path.join(__dirname, "..", "public", "art"),
  (chunks) => Buffer.from(chunks.map((c) => c.text).join(""), "utf8")
);
console.log(`decode-assets: fonts wrote ${fonts.made}, skipped ${fonts.skipped}; art wrote ${art.made}, skipped ${art.skipped}`);
