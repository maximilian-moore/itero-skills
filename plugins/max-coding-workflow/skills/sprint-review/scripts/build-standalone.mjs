#!/usr/bin/env node
/**
 * Bundle docs/sprint-review/index.html + local img/* files into a single
 * self-contained docs/sprint-review/standalone.html with base64 data URIs.
 *
 * Zero external dependencies — Node built-ins only.
 *
 * Usage:
 *   node build-standalone.mjs
 *   node build-standalone.mjs --input docs/sprint-review/index.html --output docs/sprint-review/standalone.html
 */

import fs from "node:fs";
import path from "node:path";

const MIME_BY_EXT = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

function parseArgs(argv) {
  let input = "docs/sprint-review/index.html";
  let output = "docs/sprint-review/standalone.html";
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--input" && argv[i + 1]) {
      input = argv[++i];
    } else if (arg === "--output" && argv[i + 1]) {
      output = argv[++i];
    } else if (arg === "-h" || arg === "--help") {
      console.log(
        "Usage: node build-standalone.mjs [--input docs/sprint-review/index.html] [--output docs/sprint-review/standalone.html]"
      );
      process.exit(0);
    } else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(1);
    }
  }
  return { input, output };
}

function main() {
  const { input, output } = parseArgs(process.argv.slice(2));
  const inputPath = path.resolve(input);
  const outputPath = path.resolve(output);

  if (!fs.existsSync(inputPath)) {
    console.error(`Input HTML not found: ${inputPath}`);
    process.exit(1);
  }

  const baseDir = path.dirname(inputPath);
  const html = fs.readFileSync(inputPath, "utf8");

  const missing = [];
  let inlinedCount = 0;

  // Replace local <img ... src="..."> attributes with base64 data URIs.
  const imgTagRegex = /(<img\b[^>]*?\bsrc=)(["'])([^"']+)\2/gi;
  const bundled = html.replace(imgTagRegex, (match, prefix, quote, src) => {
    const trimmed = src.trim();
    if (
      !trimmed ||
      trimmed.startsWith("data:") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("//")
    ) {
      return match;
    }

    const cleanRel = trimmed.split(/[?#]/)[0];
    const assetPath = path.resolve(baseDir, cleanRel);
    const relFromBase = path.relative(baseDir, assetPath);
    if (relFromBase.startsWith("..") || path.isAbsolute(relFromBase)) {
      missing.push(`${trimmed} (outside input directory)`);
      return match;
    }
    if (!fs.existsSync(assetPath)) {
      missing.push(trimmed);
      return match;
    }

    const ext = path.extname(assetPath).toLowerCase();
    const mime = MIME_BY_EXT[ext];
    if (!mime) {
      missing.push(`${trimmed} (unsupported image extension: ${ext || "none"})`);
      return match;
    }

    const data = fs.readFileSync(assetPath);
    const dataUri = `data:${mime};base64,${data.toString("base64")}`;
    inlinedCount += 1;
    return `${prefix}${quote}${dataUri}${quote}`;
  });

  if (missing.length > 0) {
    console.error("Failed to build standalone HTML. Missing or unsupported local images:");
    for (const item of missing) {
      console.error(`  - ${item}`);
    }
    process.exit(1);
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, bundled, "utf8");
  const kb = (Buffer.byteLength(bundled, "utf8") / 1024).toFixed(1);
  console.log(`Built ${output} (${inlinedCount} local image(s) embedded, ${kb} KB).`);
}

main();
