#!/usr/bin/env node
/**
 * Fast bulk upload of public/tiles to R2 through the temporary Wrangler-deployed Worker
 * (scripts/r2-uploader-worker). Shares the resumable progress log with upload-tiles-r2.mjs.
 *
 * Usage:
 *   node scripts/upload-tiles-r2-fast.mjs --endpoint https://manara-r2-uploader.<sub>.workers.dev [--used-only] [--folders FAC-00004,FAC-00005] [--concurrency 48]
 * Secret is read from scripts/.r2-upload-secret.txt
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const TILES_ROOT = path.join(ROOT, "public", "tiles");
const DONE_LOG = path.join(ROOT, "scripts", ".r2-upload-done.txt");
const FAILED_LOG = path.join(ROOT, "scripts", ".r2-upload-failed.txt");
const SECRET = fs.readFileSync(path.join(ROOT, "scripts", ".r2-upload-secret.txt"), "utf8").trim();

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const v = process.argv[i + 1];
  return v && !v.startsWith("--") ? v : true;
}

const endpoint = String(arg("endpoint", "")).replace(/\/+$/, "");
const folders = String(arg("folders", "FAC-00004,FAC-00005")).split(",").map((s) => s.trim()).filter(Boolean);
const concurrency = Number(arg("concurrency", 48));
const usedOnly = Boolean(arg("used-only", false));
if (!endpoint) {
  console.error("Missing --endpoint <worker url>");
  process.exit(1);
}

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

const TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".json": "application/json" };

async function put(item) {
  const body = await fs.promises.readFile(item.file);
  const url = `${endpoint}/${item.key.split("/").map(encodeURIComponent).join("/")}`;
  const res = await fetch(url, {
    method: "PUT",
    body,
    headers: {
      "x-upload-secret": SECRET,
      "content-type": TYPES[path.extname(item.file).toLowerCase()] || "application/octet-stream",
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${await res.text().catch(() => "")}`);
}

async function main() {
  const usedRooms = getUsedRoomPaths();
  const done = new Set(fs.existsSync(DONE_LOG) ? fs.readFileSync(DONE_LOG, "utf8").split(/\r?\n/).filter(Boolean) : []);

  const items = [];
  for (const folder of folders) {
    const dir = path.join(TILES_ROOT, folder);
    if (!fs.existsSync(dir)) continue;
    for (const file of walk(dir)) {
      const key = path.relative(TILES_ROOT, file).split(path.sep).join("/");
      const room = key.split("/").slice(0, 3).join("/");
      items.push({ file, key, priority: usedRooms.has(room) ? 0 : 1 });
    }
  }
  const queue = items
    .filter((it) => !done.has(it.key) && (!usedOnly || it.priority === 0))
    .sort((a, b) => a.priority - b.priority || a.key.localeCompare(b.key));

  const total = queue.length;
  console.log(`Already uploaded: ${done.size} | To upload: ${total}`);
  if (!total) return;

  const doneStream = fs.createWriteStream(DONE_LOG, { flags: "a" });
  const failed = [];
  let completed = 0;
  let cursor = 0;
  const started = Date.now();

  async function worker() {
    while (cursor < queue.length) {
      const item = queue[cursor++];
      let lastErr;
      for (let attempt = 1; attempt <= 4; attempt++) {
        try {
          await put(item);
          lastErr = null;
          break;
        } catch (err) {
          lastErr = err;
          await new Promise((r) => setTimeout(r, 500 * attempt));
        }
      }
      completed++;
      if (!lastErr) doneStream.write(item.key + "\n");
      else {
        failed.push(item.key);
        console.error(`\nFAILED ${item.key}: ${lastErr.message}`);
      }
      if (completed % 200 === 0 || completed === total) {
        const rate = completed / ((Date.now() - started) / 1000);
        console.log(`${completed}/${total} files · ${rate.toFixed(1)} files/s · ETA ~${Math.round((total - completed) / rate / 60)} min`);
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, worker));
  await new Promise((r) => doneStream.end(r));
  console.log(`Done. Uploaded ${completed - failed.length}, failed ${failed.length}.`);
  if (failed.length) {
    fs.writeFileSync(FAILED_LOG, failed.join("\n") + "\n");
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
