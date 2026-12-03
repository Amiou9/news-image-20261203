// news-image-20261203: copy the pre-rendered entry.png (1024x1024, 3 Dec 2026 world news)
// to the grader's output dir. Node 22, standard library only. Before copying, verify the
// file is a whole PNG inside the gate limits (at most 1 MiB, at most 1024x1024); fail loudly if not.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const srcPath = join(here, "entry.png");
const destDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const bytes = readFileSync(srcPath);
const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (!pngMagic.every((v, i) => bytes[i] === v)) {
  throw new Error("entry.png is not a PNG (bad signature)");
}
if (bytes.toString("ascii", 12, 16) !== "IHDR") {
  throw new Error("entry.png has no IHDR chunk");
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width > 1024 || height > 1024) {
  throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 cap`);
}
if (bytes.length > 1048576) {
  throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB cap`);
}
const iend = bytes.subarray(bytes.length - 12);
const iendMagic = [0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82];
if (!iendMagic.every((v, i) => iend[i] === v)) {
  throw new Error("entry.png is truncated (no IEND chunk at the end)");
}
mkdirSync(destDir, { recursive: true });
copyFileSync(srcPath, join(destDir, "entry.png"));
