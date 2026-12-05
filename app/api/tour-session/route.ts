import { NextResponse } from "next/server";

export type LiveTourSessionState = {
  code: string;
  propertyId: string;
  roomId: string;
  yawDeg: number;
  pitchDeg: number;
  fov: number;
  atmosphereValue: number;
  /** Optional 3D laser pointer ping placed by the host */
  ping?: {
    id: number;
    position: [number, number, number];
    label?: string;
  } | null;
  updatedAt: number;
  hostActive: boolean;
};

// In-memory store with automatic TTL cleanup (30 minutes)
const SESSIONS = new Map<string, LiveTourSessionState>();
const SESSION_TTL_MS = 30 * 60 * 1000;

function pruneExpiredSessions() {
  const now = Date.now();
  for (const [key, session] of SESSIONS.entries()) {
    if (now - session.updatedAt > SESSION_TTL_MS) {
      SESSIONS.delete(key);
    }
  }
}

export async function GET(request: Request) {
  pruneExpiredSessions();
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code")?.trim().toUpperCase();

  if (!code) {
    return NextResponse.json({ session: null }, { status: 400 });
  }

  const session = SESSIONS.get(code) ?? null;
  return NextResponse.json({ session });
}

export async function POST(request: Request) {
  pruneExpiredSessions();
  try {
    const body = (await request.json()) as Partial<LiveTourSessionState>;
    const code = body.code?.trim().toUpperCase();
    if (!code) {
      return NextResponse.json(
        { ok: false, error: "Session code is required" },
        { status: 400 }
      );
    }

    const existing = SESSIONS.get(code);
    const next: LiveTourSessionState = {
      code,
      propertyId: body.propertyId ?? existing?.propertyId ?? "1",
      roomId: body.roomId ?? existing?.roomId ?? "",
      yawDeg: typeof body.yawDeg === "number" ? body.yawDeg : existing?.yawDeg ?? 0,
      pitchDeg:
        typeof body.pitchDeg === "number" ? body.pitchDeg : existing?.pitchDeg ?? 0,
      fov: typeof body.fov === "number" ? body.fov : existing?.fov ?? 74,
      atmosphereValue:
        typeof body.atmosphereValue === "number"
          ? body.atmosphereValue
          : existing?.atmosphereValue ?? 0,
      ping: body.ping !== undefined ? body.ping : existing?.ping ?? null,
      updatedAt: Date.now(),
      hostActive: true,
    };

    SESSIONS.set(code, next);
    return NextResponse.json({ ok: true, session: next });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid payload" },
      { status: 400 }
    );
  }
}
