import fs from "fs";
import path from "path";

function extractPhotos(file) {
  const t = fs.readFileSync(file, "utf8");
  return [...t.matchAll(/photo:\s*"([^"]+)"/g)].map((m) => m[1]);
}

function extractSrcs(file) {
  const t = fs.readFileSync(file, "utf8");
  return [...t.matchAll(/src:\s*"(\/[^"]+)"/g)].map((m) => m[1]);
}

const refs = [
  ...extractPhotos("src/lib/jockeys.ts"),
  ...extractPhotos("src/lib/trainers.ts"),
  ...extractSrcs("src/lib/racing-images.ts"),
  ...extractSrcs("src/lib/regions.ts"),
  "/racing/cover-splash-hd.gif",
  "/racing/safari-gate-bg.gif",
  "/racing/action-1.jpg",
  "/racing/action-2.jpg",
  "/racing/dubai.jpg",
];

const unique = [...new Set(refs)];
const missing = unique.filter((p) => !fs.existsSync(path.join("public", p.replace(/^\//, ""))));

console.log(JSON.stringify({ refs: unique.length, missing: missing.length, missingList: missing }, null, 2));
