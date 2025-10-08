import * as dotenv from 'dotenv';
dotenv.config();

// Polyfill browser ErrorEvent in Node (some library code checks instanceof ErrorEvent)
if (typeof (globalThis as any).ErrorEvent === 'undefined') {
  (globalThis as any).ErrorEvent = class ErrorEvent extends Error {};
}

import { JobContext, WorkerOptions, cli, voice, initializeLogger } from '@livekit/agents';
import { STT } from '@livekit/agents-plugin-openai';
import { LLM } from '@livekit/agents-plugin-google';
import { TTS } from '@livekit/agents-plugin-neuphonic';

class MyAgent extends voice.Agent {
  constructor() {
    super({
      instructions: "You are a friendly voice assistant",
    });
  }
}

export default MyAgent;

async function entrypoint(ctx: JobContext) {
  // Create the agent session with custom STT, LLM, and TTS
  const session = new voice.AgentSession({
    stt: new STT({
      model: 'whisper-1',  // OpenAI Whisper for real-time STT (buffered via VAD)
      language: 'en',  // Adjust as needed
    }),
    llm: new LLM({
      model: 'gemini-2.5-flash-lite', 
    }),
    tts: new TTS({
      voiceId: 'fc854436-2dac-4d21-aa69-ae17b54e98eb',  // Example voice ID; get from Neuphonic dashboard
      speed: 1.0,  // Adjust as needed
      model: 'neu_hq',  // High-quality model
    }),
    // Use defaults for VAD, turn detection, etc., for natural conversation handling
  });

  // Start the session (agent joins the room and begins processing)
  await session.start({ agent: new MyAgent(), room: ctx.room });
}

// Run the worker (listens for room events/jobs)
const workerOptions = new WorkerOptions({
  agent: new URL(import.meta.url).pathname,
});

// If run directly (npm run dev -> tsx index.ts), initialize logger and start a Worker.
if (process.argv[1] && process.argv[1].endsWith('index.ts')) {
  initializeLogger({ pretty: true, level: process.env.LOG_LEVEL || 'debug' });
  (async () => {
    const { Worker } = await import('@livekit/agents');
    const w = new Worker(workerOptions);
    console.log('Starting local Worker (dev)');
    await w.run();
  })().catch((e) => {
    console.error('Worker failed to start:', e);
    process.exit(1);
  });
}