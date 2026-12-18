// One Image: A Friendly Robot Trying to Bake Bread
// Entry program: writes the finished 1024x1024 picture to /output/entry.png.
// The picture was generated for this bounty: a tiny flour-dusted kitchen robot
// proudly holding a hilariously lopsided sourdough loaf with one giant bubble.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const candidates = [
  join(here, "assets", "robot-bake.png"),
  join(process.cwd(), "assets", "robot-bake.png"),
  join(here, "robot-bake.png"),
];
const src = candidates.find((p) => existsSync(p));
if (!src) throw new Error("robot-bake.png asset not found");
const png = readFileSync(src);

// Validate PNG signature and 1024x1024 IHDR dimensions before writing.
const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
for (let i = 0; i < sig.length; i++) {
  if (png[i] !== sig[i]) throw new Error("asset is not a PNG");
}
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`expected 1024x1024, got ${width}x${height}`);
}

const outDir = existsSync("/output") ? "/output" : join(process.cwd(), "output");
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.png");
writeFileSync(outPath, png);

// Re-read what landed on disk and confirm it is byte-identical to the asset,
// so a truncated write can never silently reach the judge.
const written = readFileSync(outPath);
if (!written.equals(png)) {
  throw new Error(`output mismatch: wrote ${png.length} bytes, read back ${written.length}`);
}
console.log(`wrote ${outPath} (${png.length} bytes, ${width}x${height}, verified)`);
