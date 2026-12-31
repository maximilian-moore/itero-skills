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

import crypto from "node:crypto";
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

function isRemoteUrl(value) {
  return /^(?:https?:|\/\/)/i.test(value);
}

function isWithinDir(parentRealDir, childRealPath) {
  const rel = path.relative(parentRealDir, childRealPath);
  return rel !== "" && !rel.startsWith("..") && !path.isAbsolute(rel);
}

function main() {
  const { input, output } = parseArgs(process.argv.slice(2));
  const resolvedInput = path.resolve(input);
  const resolvedOutput = path.resolve(output);

  if (!fs.existsSync(resolvedInput)) {
    console.error(`Input HTML not found: ${resolvedInput}`);
    process.exit(1);
  }

  const inputStat = fs.statSync(resolvedInput);
  if (!inputStat.isFile()) {
    console.error(`Input path is not a regular file: ${resolvedInput}`);
    process.exit(1);
  }

  const realInputPath = fs.realpathSync(resolvedInput);
  const baseRealDir = path.dirname(realInputPath);
  const html = fs.readFileSync(realInputPath, "utf8");

  // Validate output path before doing work.
  if (fs.existsSync(resolvedOutput)) {
    const outLstat = fs.lstatSync(resolvedOutput);
    if (outLstat.isSymbolicLink()) {
      console.error(`Refusing to overwrite symlink output path: ${resolvedOutput}`);
      process.exit(1);
    }
    if (fs.realpathSync(resolvedOutput) === realInputPath) {
      console.error("Output path must not alias the input HTML file.");
      process.exit(1);
    }
  } else if (resolvedOutput === realInputPath || resolvedOutput === resolvedInput) {
    console.error("Output path must not alias the input HTML file.");
    process.exit(1);
  }

  const issues = [];
  let inlinedCount = 0;

  // Reject external stylesheets/scripts that would break offline viewing.
  const externalTagRegex = /<(?:script|link)\b[^>]*?\s(?:src|href)\s*=\s*(["'])([^"']+)\1[^>]*>/gi;
  for (const m of html.matchAll(externalTagRegex)) {
    const ref = m[2].trim();
    if (isRemoteUrl(ref)) {
      issues.push(`External asset not allowed in standalone build: ${ref}`);
    }
  }

  // Reject srcset attributes on <img> or <source> because standalone bundler only inlines <img src>.
  const srcsetRegex = /<(?:img|source)\b[^>]*?\ssrcset\s*=\s*(["'])([^"']+)\1[^>]*>/gi;
  for (const m of html.matchAll(srcsetRegex)) {
    issues.push(`Unsupported srcset attribute in standalone build: ${m[2].trim()}`);
  }

  // Match <img ...> tags and inline only true src attributes (never data-src).
  const imgElementRegex = /<img\b[^>]*>/gi;
  const srcAttrRegex = /(\ssrc\s*=\s*)(["'])([^"']*)\2/i;

  const bundled = html.replace(imgElementRegex, (imgTag) => {
    const match = imgTag.match(srcAttrRegex);
    if (!match) return imgTag;

    const [fullAttr, attrPrefix, quote, rawSrc] = match;
    const trimmed = rawSrc.trim();

    if (!trimmed || trimmed.startsWith("data:")) {
      return imgTag;
    }

    if (isRemoteUrl(trimmed)) {
      issues.push(`Remote <img> src not allowed in standalone build: ${trimmed}`);
      return imgTag;
    }

    const cleanRel = trimmed.split(/[?#]/)[0];
    const candidatePath = path.resolve(baseRealDir, cleanRel);

    if (!fs.existsSync(candidatePath)) {
      issues.push(`Missing local image: ${trimmed}`);
      return imgTag;
    }

    const realAssetPath = fs.realpathSync(candidatePath);
    if (!isWithinDir(baseRealDir, realAssetPath)) {
      issues.push(`Local image resolves outside input directory: ${trimmed}`);
      return imgTag;
    }

    const assetStat = fs.statSync(realAssetPath);
    if (!assetStat.isFile()) {
      issues.push(`Local image is not a regular file: ${trimmed}`);
      return imgTag;
    }

    const ext = path.extname(realAssetPath).toLowerCase();
    const mime = MIME_BY_EXT[ext];
    if (!mime) {
      issues.push(`Unsupported image extension (${ext || "none"}): ${trimmed}`);
      return imgTag;
    }

    const data = fs.readFileSync(realAssetPath);
    const dataUri = `data:${mime};base64,${data.toString("base64")}`;
    inlinedCount += 1;
    const replacedAttr = `${attrPrefix}${quote}${dataUri}${quote}`;
    return imgTag.replace(fullAttr, replacedAttr);
  });

  if (issues.length > 0) {
    console.error("Failed to build standalone HTML:");
    for (const item of issues) {
      console.error(`  - ${item}`);
    }
    process.exit(1);
  }

  const outDir = path.dirname(resolvedOutput);
  fs.mkdirSync(outDir, { recursive: true });
  const realOutDir = fs.realpathSync(outDir);
  const tmpName = `.standalone-${process.pid}-${crypto.randomBytes(6).toString("hex")}.tmp`;
  const tmpPath = path.join(realOutDir, tmpName);

  try {
    fs.writeFileSync(tmpPath, bundled, { encoding: "utf8", mode: 0o644 });
    fs.renameSync(tmpPath, resolvedOutput);
  } catch (err) {
    try { fs.unlinkSync(tmpPath); } catch {}
    throw err;
  }

  const kb = (Buffer.byteLength(bundled, "utf8") / 1024).toFixed(1);
  console.log(`Built ${output} (${inlinedCount} local image(s) embedded, ${kb} KB).`);
}

main();
