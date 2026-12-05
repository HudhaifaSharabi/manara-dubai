import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import type { TourRoomNode } from "../../data/tourManifest";

const OVERRIDES_FILE = path.join(
  process.cwd(),
  "app",
  "data",
  "tourOverrides.json"
);

type OverridesMap = Record<string, TourRoomNode[]>;

function readOverrides(): OverridesMap {
  try {
    if (!fs.existsSync(OVERRIDES_FILE)) return {};
    const raw = fs.readFileSync(OVERRIDES_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as OverridesMap) : {};
  } catch {
    return {};
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const propertyId = searchParams.get("propertyId");
  const all = readOverrides();

  if (propertyId) {
    return NextResponse.json({ rooms: all[propertyId] ?? null });
  }
  return NextResponse.json({ overrides: all });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      propertyId?: string;
      rooms?: TourRoomNode[] | null;
    };

    if (!body.propertyId) {
      return NextResponse.json(
        { ok: false, error: "propertyId is required" },
        { status: 400 }
      );
    }

    const all = readOverrides();
    if (body.rooms === null) {
      delete all[body.propertyId];
    } else if (Array.isArray(body.rooms)) {
      all[body.propertyId] = body.rooms;
    }

    fs.writeFileSync(OVERRIDES_FILE, JSON.stringify(all, null, 2), "utf-8");
    return NextResponse.json({ ok: true, savedToDisk: true });
  } catch (error) {
    // Gracefully report fallback so client keeps localStorage persistence in read-only prod hosts
    console.warn("Could not write tourOverrides.json:", error);
    return NextResponse.json({ ok: true, savedToDisk: false });
  }
}
