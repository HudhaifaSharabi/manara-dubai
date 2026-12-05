import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

export type TileCatalogNode = {
  /** Path relative to /tiles, e.g. "FAC-00005/PLA-00044/HOT-00220" or "room1" */
  tilePath: string;
  facilitiesId: string;
  placeId: string;
  hotId: string;
  maxLevel: 1 | 2 | 3 | 4;
  hasPreview: boolean;
  thumbUrl: string;
};

function detectMaxLevel(dir: string): 1 | 2 | 3 | 4 {
  if (fs.existsSync(path.join(dir, "4"))) return 4;
  if (fs.existsSync(path.join(dir, "3"))) return 3;
  if (fs.existsSync(path.join(dir, "2"))) return 2;
  return 1;
}

/**
 * Dynamically scans /public/tiles on disk so the Hotspot Authoring Studio
 * can pick ANY real 360° cubemap folder as a hotspot destination.
 */
export async function GET() {
  try {
    const tilesRoot = path.join(process.cwd(), "public", "tiles");
    if (!fs.existsSync(tilesRoot)) {
      return NextResponse.json({ nodes: [] });
    }

    const nodes: TileCatalogNode[] = [];
    const topEntries = fs.readdirSync(tilesRoot, { withFileTypes: true });

    for (const top of topEntries) {
      if (!top.isDirectory()) continue;
      const topPath = path.join(tilesRoot, top.name);

      // Case A: Direct single-room folder inside /public/tiles (e.g. "room1", "HOT-00023")
      if (fs.existsSync(path.join(topPath, "preview.jpg"))) {
        const hasL1Thumb = fs.existsSync(
          path.join(topPath, "1", "f", "0", "0.jpg")
        );
        nodes.push({
          tilePath: top.name,
          facilitiesId: "LOCAL",
          placeId: "DIRECT",
          hotId: top.name,
          maxLevel: detectMaxLevel(topPath),
          hasPreview: true,
          thumbUrl: hasL1Thumb
            ? `/tiles/${top.name}/1/f/0/0.jpg`
            : `/tiles/${top.name}/preview.jpg`,
        });
        continue;
      }

      // Case B: Structured FAC-XXXXX / PLA-XXXXX / HOT-XXXXX hierarchy
      const placeEntries = fs.readdirSync(topPath, { withFileTypes: true });
      for (const place of placeEntries) {
        if (!place.isDirectory()) continue;
        const placePath = path.join(topPath, place.name);
        const hotEntries = fs.readdirSync(placePath, { withFileTypes: true });

        for (const hot of hotEntries) {
          if (!hot.isDirectory()) continue;
          const hotPath = path.join(placePath, hot.name);
          const hasPreview = fs.existsSync(path.join(hotPath, "preview.jpg"));
          if (!hasPreview) continue;

          const tilePath = `${top.name}/${place.name}/${hot.name}`;
          const hasL1Thumb = fs.existsSync(
            path.join(hotPath, "1", "f", "0", "0.jpg")
          );
          nodes.push({
            tilePath,
            facilitiesId: top.name,
            placeId: place.name,
            hotId: hot.name,
            maxLevel: detectMaxLevel(hotPath),
            hasPreview: true,
            thumbUrl: hasL1Thumb
              ? `/tiles/${tilePath}/1/f/0/0.jpg`
              : `/tiles/${tilePath}/preview.jpg`,
          });
        }
      }
    }

    nodes.sort((a, b) => a.tilePath.localeCompare(b.tilePath));
    return NextResponse.json({ nodes });
  } catch (error) {
    console.error("Failed to scan /public/tiles:", error);
    return NextResponse.json(
      { nodes: [], error: "Unable to scan local tiles directory" },
      { status: 500 }
    );
  }
}
