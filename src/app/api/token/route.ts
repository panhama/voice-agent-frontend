import { AccessToken } from 'livekit-server-sdk';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export const revalidate = 0;  // No caching

export async function GET(req: NextRequest) {
  const room = req.nextUrl.searchParams.get('room') || 'voice-agent-room';  // Default room name
  const username = req.nextUrl.searchParams.get('username') || 'user';  // Default username
  if (!room || !username) {
    return NextResponse.json({ error: 'Missing query params' }, { status: 400 });
  }

  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const wsUrl = process.env.LIVEKIT_URL || 'wss://livekit.aurelonlabs.com';

  if (!apiKey || !apiSecret || !wsUrl) {
    return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
  }

  const at = new AccessToken(apiKey, apiSecret, { identity: username });
  at.addGrant({ room, roomJoin: true, canPublish: true, canSubscribe: true });

  return NextResponse.json(
    { token: await at.toJwt() },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}