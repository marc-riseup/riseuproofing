import { NextRequest, NextResponse } from 'next/server';
import { runPantherTurn, type PantherChatMessageInput } from '@/lib/panther/anthropic';
import { MAX_PANTHER_IMAGES, validateIncomingImagePayload, type IncomingVisionImage } from '@/lib/panther/vision';

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 20;
const ipHits = new Map<string, number[]>();

export function checkPantherRateLimit(ip: string, now = Date.now()): boolean {
  const cutoff = now - RATE_WINDOW_MS;
  const existing = (ipHits.get(ip) || []).filter((ts) => ts > cutoff);
  if (existing.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, existing);
    return false;
  }
  existing.push(now);
  ipHits.set(ip, existing);
  if (ipHits.size > 5000) {
    for (const [k, list] of ipHits) {
      if (list.every((ts) => ts <= cutoff)) ipHits.delete(k);
    }
  }
  return true;
}

function getBackendUrl(): string | null {
  return (
    process.env.FASTAPI_BACKEND_URL ||
    (process.env.USE_FASTAPI === 'true' ? 'http://127.0.0.1:8000' : null)
  );
}

function sanitizeMessages(raw: unknown): PantherChatMessageInput[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 24) return null;
  const clean: PantherChatMessageInput[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') return null;
    const obj = item as Record<string, unknown>;
    const role = obj.role;
    const text = typeof obj.text === 'string' ? obj.text.trim() : '';
    if ((role !== 'user' && role !== 'assistant') || !text || text.length > 3500) {
      return null;
    }
    clean.push({ role, text });
  }
  if (clean[clean.length - 1]?.role !== 'user') return null;
  return clean;
}

export async function POST(req: NextRequest) {
  const forwarded = req.headers.get('x-forwarded-for') || '';
  const clientIp = forwarded.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'local';
  if (!checkPantherRateLimit(clientIp)) {
    return NextResponse.json(
      {
        error: 'Too many chat messages right now. Please wait a few minutes or call (760) 622-1230.',
      },
      { status: 429 },
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await req.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body.' }, { status: 400 });
  }

  const messages = sanitizeMessages(body.messages);
  if (!messages) {
    return NextResponse.json({ error: 'Invalid conversation messages.' }, { status: 400 });
  }

  const rawImages = Array.isArray(body.images) ? body.images : [];
  if (rawImages.length > MAX_PANTHER_IMAGES) {
    return NextResponse.json(
      { error: `Maximum ${MAX_PANTHER_IMAGES} photos per message.` },
      { status: 400 },
    );
  }

  const images: IncomingVisionImage[] = [];
  for (const rawImg of rawImages) {
    const validated = validateIncomingImagePayload(rawImg);
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }
    images.push(validated.image);
  }

  const result = await runPantherTurn({
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    history: messages,
    images,
    toolContext: {
      backendUrl: getBackendUrl(),
      apiKey: process.env.RISEUP_API_KEY || undefined,
      turnstileToken: typeof body.turnstileToken === 'string' ? body.turnstileToken : undefined,
      formToken: typeof body.formToken === 'string' ? body.formToken : undefined,
      telemetry: body.telemetry,
      attribution: body.attribution,
      visionUsed: images.length > 0 || body.hasPriorVision === true,
      lastBallpark: null,
    },
  });

  return NextResponse.json(result);
}
