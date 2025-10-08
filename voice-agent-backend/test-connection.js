import * as dotenv from 'dotenv';
dotenv.config();

import { Room } from '@livekit/rtc-node';
import { AccessToken } from 'livekit-server-sdk';

async function testConnection() {
  const roomName = 'test-room';
  const participantName = 'test-participant';

  // Generate token
  const token = new AccessToken(process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET, { identity: participantName });
  token.addGrant({ roomJoin: true, room: roomName });
  const jwt = token.toJwt();

  const room = new Room();
  room.on('connected', () => {
    console.log('Connected to room successfully!');
    room.disconnect();
    process.exit(0);
  });
  room.on('disconnected', () => {
    console.log('Disconnected from room');
  });
  room.on('connectionStateChanged', (state) => {
    console.log('Connection state:', state);
  });

  try {
    await room.connect(process.env.LIVEKIT_URL, jwt, {
      autoSubscribe: true,
    });
  } catch (e) {
    console.error('Failed to connect:', e.message);
    process.exit(1);
  }
}

testConnection();
