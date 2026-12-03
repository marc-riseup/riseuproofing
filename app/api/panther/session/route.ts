import { NextRequest, NextResponse } from 'next/server';
import {
  createRecordedSession, newSession, readBody, readSession, recordingError,
  recordingRequest, setSession, RecordingError,
} from '@/lib/panther/recording-server';

export async function GET(req: NextRequest) {
  try {
    const session = readSession(req);
    if (!session) return NextResponse.json({ conversation: null }, { headers: { 'Cache-Control': 'no-store' } });
    return NextResponse.json({ conversation: await recordingRequest(session) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof RecordingError && error.status === 404) {
      const response = NextResponse.json({ conversation: null }, { headers: { 'Cache-Control': 'no-store' } });
      response.cookies.set('riseup_panther_session', '', { path: '/api/panther', maxAge: 0 });
      return response;
    }
    return recordingError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await readBody(req);
    const previous = readSession(req);
    if (previous && body.newChat !== true) {
      return NextResponse.json({ conversation: await recordingRequest(previous) });
    }
    if (previous) await recordingRequest(previous, '/end', {});
    const session = newSession();
    await createRecordedSession(session, body);
    return setSession(NextResponse.json({ conversation: await recordingRequest(session) }), session);
  } catch (error) { return recordingError(error); }
}
