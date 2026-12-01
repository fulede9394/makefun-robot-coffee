// Tiny Robot Coffee Buddy Art Jam
// A tiny robot buddy cradling a steaming cup of coffee, ready for the art jam.
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

// Gate mirror: entry must stay a 1024x1024 PNG under 1 MiB.
const hereDir = path.dirname(fileURLToPath(import.meta.url));

const entryConfig = {
  // The one picture: a cozy little robot with its coffee cup, game-icon clean.
  sourceImage: "robot.png",
  assetsDir: "assets",
  outFile: "entry.png",
  maxBytes: 1048576,
  sidePx: 1024,
};

function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) return fromEnv;
  return path.join(process.cwd(), "output");
}

function readPngSize(buf: Buffer): { width: number; height: number } {
  // Minimal PNG header parse: width/height live in the IHDR chunk.
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) {
    throw new Error("source is not a PNG image");
  }
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function validate(buf: Buffer): void {
  if (buf.length === 0) throw new Error("source image is empty");
  if (buf.length > entryConfig.maxBytes) {
    throw new Error(`source image is ${buf.length} bytes, over the 1 MiB gate`);
  }
  const dims = readPngSize(buf);
  if (dims.width !== entryConfig.sidePx || dims.height !== entryConfig.sidePx) {
    throw new Error(`expected ${entryConfig.sidePx}x${entryConfig.sidePx}, got ${dims.width}x${dims.height}`);
  }
}

function main(): void {
  const srcPath = path.join(hereDir, entryConfig.assetsDir, entryConfig.sourceImage);
  const imageBytes = fs.readFileSync(srcPath);
  validate(imageBytes);
  const outDir = resolveOutputDir();
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, entryConfig.outFile), imageBytes);
  console.log(`wrote ${entryConfig.outFile}: ${imageBytes.length} bytes, ${entryConfig.sidePx}x${entryConfig.sidePx} PNG`);
}

main();
