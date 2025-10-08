import * as dotenv from 'dotenv';
dotenv.config();

import { AccessToken } from 'livekit-server-sdk';
import WebSocket from 'ws';

async function testAgentWS() {
  // Generate agent token
  const token = new AccessToken(process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET);
  token.addGrant({ agent: true });
  const jwt = token.toJwt();

  // Construct URL from env var
  let url = process.env.LIVEKIT_URL;
  if (!url.startsWith('ws://') && !url.startsWith('wss://')) {
    url = 'wss://' + url;
  }
  url = url + '/agent';
  console.log('Connecting to agent WS:', url);
  console.log('Using API Key:', process.env.LIVEKIT_API_KEY);

  const ws = new WebSocket(url, {
    headers: { authorization: 'Bearer ' + jwt },
    rejectUnauthorized: false,  // For self-signed certs
  });

  ws.on('open', () => {
    console.log('Agent WebSocket connected successfully!');
    ws.close();
    process.exit(0);
  });

  ws.on('error', (error) => {
    console.error('Agent WebSocket error:', error.message);
    process.exit(1);
  });

  ws.on('close', (code, reason) => {
    console.log('Agent WebSocket closed:', code, reason.toString());
    if (code !== 1000) {
      process.exit(1);
    }
  });

  setTimeout(() => {
    console.log('Timeout: closing WS');
    ws.close();
    process.exit(1);
  }, 10000);
}

testAgentWS();
