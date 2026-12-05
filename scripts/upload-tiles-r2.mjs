#!/usr/bin/env node
/**
 * Uploads 360° cubemap tiles from public/tiles to a Cloudflare R2 bucket using Wrangler CLI.
 *
 * Usage:
 *   node scripts/upload-tiles-r2.mjs --bucket manara-tiles [--folders FAC-00004,FAC-00005] [--concurrency 12] [--used-only]
 *
 * - Rooms referenced by app/data/tourManifest.ts + tourOverrides.json are uploaded FIRST,
 *   so the live site works long before the full upload finishes.
 * - Resumable: every uploaded key is appended to scripts/.r2-upload-done.txt and skipped on re-run.
 * - Object keys mirror the local layout: FAC-00005/PLA-00044/HOT-00220/1/f/0/0.jpg
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const TILES_ROOT = path.join(ROOT, "public", "tiles");
const DONE_LOG = path.join(ROOT, "scripts", ".r2-upload-done.txt");
const FAILED_LOG = path.join(ROOT, "scripts", ".r2-upload-failed.txt");
const WRANGLER = path.join(ROOT, "node_modules", "wrangler", "bin", "wrangler.js");

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const v = process.argv[i + 1];
  return v && !v.startsWith("--") ? v : true;
}

const bucket = arg("bucket");
const folders = String(arg("folders", "FAC-00004,FAC-00005")).split(",").map((s) => s.trim()).filter(Boolean);
const concurrency = Number(arg("concurrency", 12));
const usedOnly = Boolean(arg("used-only", false));
const maxRetries = 3;

if (!bucket || bucket === true) {
  console.error("Missing --bucket <name>");
  process.exit(1);
}
if (!fs.existsSync(WRANGLER)) {
  console.error("Wrangler not found. Run: npm install --save-dev wrangler");
  process.exit(1);
}

/** Room paths (FAC/PLA/HOT) actually referenced by the tours */
function getUsedRoomPaths() {
  const used = new Set();
  const manifest = fs.readFileSync(path.join(ROOT, "app", "data", "tourManifest.ts"), "utf8");
  let current = null;
  for (const line of manifest.split("\n")) {
    const tour = line.match(/buildWalkthroughTour\("\d+",\s*"(FAC-\d+)",\s*"(PLA-\d+)"/);
    if (tour) current = `${tour[1]}/${tour[2]}`;
    else if (current) {
      const hot = line.match(/hotId:\s*"(HOT-\d+)"/);
      if (hot) used.add(`${current}/${hot[1]}`);
    }
  }
  const overridesPath = path.join(ROOT, "app", "data", "tourOverrides.json");
  const extra = manifest + (fs.existsSync(overridesPath) ? fs.readFileSync(overridesPath, "utf8") : "");
  for (const m of extra.matchAll(/"(FAC-\d+\/PLA-\d+\/HOT-\d+)"/g)) used.add(m[1]);
  return used;
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

function contentTypeFor(file) {
  const ext = path.extname(file).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".json") return "application/json";
  return "application/octet-stream";
}

function putObject(file, key) {
  return new Promise((resolve) => {
    const child = spawn(
      process.execPath,
      [
        WRANGLER, "r2", "object", "put", `${bucket}/${key}`,
        "--file", file,
        "--remote",
        "--content-type", contentTypeFor(file),
        "--cache-control", "public, max-age=31536000, immutable",
      ],
      { stdio: ["ignore", "ignore", "pipe"], env: { ...process.env, WRANGLER_SEND_METRICS: "false" } }
    );
    let stderr = "";
    child.stderr.on("data", (d) => (stderr += d));
    child.on("close", (code) => resolve({ ok: code === 0, stderr }));
  });
}

async function main() {
  const usedRooms = getUsedRoomPaths();
  const done = new Set(fs.existsSync(DONE_LOG) ? fs.readFileSync(DONE_LOG, "utf8").split(/\r?\n/).filter(Boolean) : []);

  let files = [];
  for (const folder of folders) {
    const dir = path.join(TILES_ROOT, folder);
    if (!fs.existsSync(dir)) {
      console.warn(`Skipping missing folder: ${dir}`);
      continue;
    }
    files.push(...walk(dir));
  }

  const items = files.map((file) => {
    const key = path.relative(TILES_ROOT, file).split(path.sep).join("/");
    const room = key.split("/").slice(0, 3).join("/");
    return { file, key, priority: usedRooms.has(room) ? 0 : 1 };
  });

  let queue = items.filter((it) => !done.has(it.key) && (!usedOnly || it.priority === 0));
  queue.sort((a, b) => a.priority - b.priority || a.key.localeCompare(b.key));

  const total = queue.length;
  const usedCount = queue.filter((q) => q.priority === 0).length;
  console.log(`Bucket: ${bucket} | Folders: ${folders.join(", ")}`);
  console.log(`Already uploaded: ${done.size} | To upload: ${total} (${usedCount} from rooms used by tours first)`);
  if (!total) return;

  const doneStream = fs.createWriteStream(DONE_LOG, { flags: "a" });
  const failed = [];
  let completed = 0;
  const started = Date.now();
  let cursor = 0;

  async function worker() {
    while (cursor < queue.length) {
      const item = queue[cursor++];
      let result;
      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        result = await putObject(item.file, item.key);
        if (result.ok) break;
        await new Promise((r) => setTimeout(r, 1000 * attempt));
      }
      completed++;
      if (result.ok) doneStream.write(item.key + "\n");
      else {
        failed.push(item.key);
        console.error(`\nFAILED ${item.key}: ${result.stderr.trim().split("\n").slice(-2).join(" ")}`);
      }
      if (completed % 25 === 0 || completed === total) {
        const rate = completed / ((Date.now() - started) / 1000);
        const eta = Math.round((total - completed) / rate / 60);
        process.stdout.write(`\r${completed}/${total} files · ${rate.toFixed(1)} files/s · ETA ~${eta} min   `);
      }
    }
  }

  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, worker));
  doneStream.end();
  console.log(`\nDone. Uploaded ${completed - failed.length}, failed ${failed.length}.`);
  if (failed.length) {
    fs.writeFileSync(FAILED_LOG, failed.join("\n") + "\n");
    console.log(`Failed keys written to ${FAILED_LOG}. Re-run the same command to retry them.`);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
