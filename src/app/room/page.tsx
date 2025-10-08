'use client';
import {
  RoomContext,
  RoomAudioRenderer,
  ControlBar,
} from '@livekit/components-react';
import '@livekit/components-styles';
import { Room } from 'livekit-client';
import { useState, useEffect } from 'react';

export default function VoiceAgentRoom() {
  const [roomInstance] = useState(() => new Room({
    adaptiveStream: true,  // Optimize audio quality
    dynacast: true,  // Dynamic quality adjustment
  }));
  const roomName = 'voice-agent-room';  // Match agent's room
  const userName = 'user';  // Customize as needed

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const resp = await fetch(`/api/token?room=${roomName}&username=${userName}`);
        const { token } = await resp.json();
        if (mounted && token) {
          await roomInstance.connect(process.env.NEXT_PUBLIC_LIVEKIT_URL || 'wss://livekit.aurelonlabs.com', token);
        }
      } catch (e) {
        console.error('Connection error:', e);
      }
    })();
    return () => {
      mounted = false;
      roomInstance.disconnect();
    };
  }, [roomInstance]);



  return (
    <RoomContext.Provider value={roomInstance}>
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <h1>Voice Agent Conversation</h1>
        <p>Speak to start interacting with the agent.</p>
        <RoomAudioRenderer />  {/* Handles all room audio playback */}
        <ControlBar controls={{ microphone: true, chat: false, screenShare: false, camera: false }} />  {/* Mic controls only */}
      </div>
    </RoomContext.Provider>
  );
}