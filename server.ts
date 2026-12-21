import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Dedicated module-scope v1beta client for Gemini 3.8 TTS
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const app = express();
app.use(express.json({ limit: '1mb' }));

// In-memory cache so repeated playback of the same narration script is instant
const voiceoverCache = new Map<string, { audioBase64: string; mimeType: string }>();

const ALLOWED_VOICES = new Set(['Charon', 'Kore', 'Puck', 'Fenrir', 'Zephyr']);

app.post('/api/voiceover', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Voiceover service is not configured. Check your API key in Settings > Secrets.',
      });
      return;
    }

    const rawScript = typeof req.body?.script === 'string' ? req.body.script.trim() : '';
    const requestedVoice = typeof req.body?.voice === 'string' ? req.body.voice.trim() : 'Charon';
    const voice = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : 'Charon';

    if (!rawScript || rawScript.length < 10) {
      res.status(400).json({ error: 'A narration script is required.' });
      return;
    }

    if (rawScript.length > 3500) {
      res.status(400).json({ error: 'Narration script is too long.' });
      return;
    }

    const cacheKey = crypto
      .createHash('sha256')
      .update(`${voice}::${rawScript}`)
      .digest('hex');

    const cached = voiceoverCache.get(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: rawScript,
          annotations: [
            {
              type: 'speech_metadata',
              style:
                'Warm, composed, authoritative luxury real estate brand narrator with refined pacing and clear international pronunciation',
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'en-US',
            voice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({
        error: 'Voiceover audio could not be generated. Please try again.',
      });
      return;
    }

    const payload = {
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
    };

    // Cap cache size gently
    if (voiceoverCache.size > 16) {
      const oldestKey = voiceoverCache.keys().next().value;
      if (oldestKey) voiceoverCache.delete(oldestKey);
    }
    voiceoverCache.set(cacheKey, payload);

    res.json(payload);
  } catch (err: unknown) {
    const errorObj = err as { status?: number; message?: string };
    const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
    const message =
      errorObj?.message || 'Unexpected error while generating voiceover audio.';
    console.error('[voiceover error]', status, message);

    if (status === 403 || status === 400) {
      res.status(status).json({
        error: 'Unable to generate voiceover. Please check your API key in Settings > Secrets.',
      });
      return;
    }
    if (status === 429) {
      res.status(429).json({
        error: 'Voiceover quota reached right now. Please wait a moment and retry.',
      });
      return;
    }

    res.status(500).json({ error: message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || 3000;

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer();
