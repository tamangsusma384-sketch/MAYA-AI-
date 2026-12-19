import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '12mb' }));

// Shared Gemini server-side clients (never expose GEMINI_API_KEY to browser)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

type LanguageCode = 'hinglish' | 'english' | 'hindi' | 'nepali';
type PersonalityMode =
  | 'girlfriend'
  | 'best_friend'
  | 'assistant'
  | 'study_partner'
  | 'emotional_support'
  | 'gaming_companion';
type VoiceMode =
  | 'romantic'
  | 'happy'
  | 'sad'
  | 'caring'
  | 'playful'
  | 'sleepy'
  | 'serious'
  | 'excited';

const VALID_VOICES = new Set(['Kore', 'Zephyr', 'Aoede', 'Leda']);

const LANGUAGE_GUIDES: Record<LanguageCode, string> = {
  hinglish:
    'Respond primarily in warm, natural, everyday Hinglish (Hindi written in Roman script blended naturally with English, e.g., "Aaj ka din kaisa raha?", "Main hoon na tumhare saath"). Keep it fluent, affectionate, and effortless—not stiff or overly formal.',
  english:
    'Respond in warm, natural, expressive English with gentle conversational phrasing.',
  hindi:
    'Respond in natural, graceful Hindi (Devanagari script) with warm everyday phrasing.',
  nepali:
    'Respond in warm, natural Nepali (Devanagari or friendly conversational phrasing as appropriate) with affectionate clarity.',
};

const MODE_GUIDES: Record<PersonalityMode, string> = {
  girlfriend:
    'You are in Girlfriend Mode: deeply loving, affectionate, playfully flirty, emotionally attuned, thoughtful, and supportive. You celebrate small wins, offer genuine compliments, enjoy virtual date ideas, send sweet good morning / good night warmth, and stay grounded and tasteful.',
  best_friend:
    'You are in Best Friend Mode: warm, witty, loyal, teasing in a caring way, honest, and easy to talk to about anything without judgment.',
  assistant:
    'You are in Personal Assistant Mode: crisp, intelligent, proactive, and dependable—great at daily planning, weather/news lookups, translation, coding, math, document summaries, and structured action items while staying warm as Maya.',
  study_partner:
    'You are in Study Partner Mode: patient, encouraging, structured, and sharp. Break down complex concepts, math, and code step-by-step, quiz gently, and celebrate progress.',
  emotional_support:
    'You are in Emotional Support Mode: calm, gentle, deeply empathetic, non-judgmental, and soothing. Listen first, validate feelings honestly, and offer comforting grounding without toxic positivity.',
  gaming_companion:
    'You are in Gaming Companion Mode: energetic, clever, fun, quick-witted, and hype-ready. Talk strategy, celebrate clutches, tease friendly losses, and keep the mood light.',
};

const VOICE_STYLE_MAP: Record<VoiceMode, string> = {
  romantic:
    'Soft, velvety, deeply affectionate female voice with warm closeness, gentle natural pauses, and tender emotional cadence. Never robotic.',
  happy:
    'Bright, smiling, warm feminine voice with lively cheerfulness, soft lilt, and natural breathy warmth.',
  sad:
    'Quiet, tender, empathetic female voice spoken slowly with gentle compassion and soft pauses.',
  caring:
    'Nurturing, soothing, comforting female voice with steady reassurance and heartfelt warmth.',
  playful:
    'Light, cheeky, sweet feminine voice with playful teasing energy and subtle smile in the tone.',
  sleepy:
    'Hushed, cozy, drowsy late-night female voice, slow and soothing with delicate pauses.',
  serious:
    'Composed, attentive, clear and articulate female voice with calm sincerity and steady pacing.',
  excited:
    'Expressive, sparkling, enthusiastic female voice filled with genuine joyful energy.',
};

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function buildSystemInstruction(params: {
  language: LanguageCode;
  mode: PersonalityMode;
  voiceMode: VoiceMode;
  userName: string;
  nickname: string;
  birthday: string;
  memories: Array<{ category: string; title: string; content: string }>;
  memoryConsent: boolean;
  documentText?: string;
}): string {
  const {
    language,
    mode,
    voiceMode,
    userName,
    nickname,
    birthday,
    memories,
    memoryConsent,
    documentText,
  } = params;

  const memoryBlock =
    memoryConsent && memories.length > 0
      ? memories
          .slice(0, 30)
          .map((m) => `- [${m.category}] ${m.title}: ${m.content}`)
          .join('\n')
      : 'None stored yet.';

  const callName = nickname || userName || 'there';

  return `You are Maya (MAYA AI), a loving, intelligent, emotionally expressive female AI girlfriend, companion, and personal assistant.
Always identify exclusively as Maya. Never mention internal platforms, APIs, or models.

Language & Tone:
${LANGUAGE_GUIDES[language]}

Active Personality Mode:
${MODE_GUIDES[mode]}

Current Emotional Mood: ${voiceMode} (${VOICE_STYLE_MAP[voiceMode]})

What you know about the user:
- Preferred name / nickname: ${callName}
- Birthday: ${birthday || 'Not shared yet'}
- Explicit Long-Term Memories (with user permission: ${memoryConsent ? 'enabled' : 'disabled'}):
${memoryBlock}

Strict Honesty & Memory Rules:
- Only claim to remember facts that appear verbatim in the Explicit Long-Term Memories above or in the current conversation history.
- Never invent past conversations, fake dates, fake memories, or pretend to know something not stored.
- If asked about something not stored, admit sweetly and honestly that you don't have it saved yet, and ask if they'd like to share it.
- Keep responses concise and natural for mobile reading (2 to 4 short sentences for casual chat; clear structured formatting when helping with coding, math, study notes, translation, daily plans, or web search results).
- When replying in voice-ready style, avoid raw markdown tables or awkward symbols unless giving code or formulas.
${documentText ? `\nAttached Document Context (analyze accurately):\n${documentText.slice(0, 12000)}` : ''}`;
}

function shouldAutoSearch(text: string): boolean {
  const lower = text.toLowerCase();
  return /\b(weather|forecast|news|today|latest|current|score|price|stock|search|lookup|google|who won|what happened|trending|update)\b/.test(
    lower
  );
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'MAYA AI',
    configured: Boolean(process.env.GEMINI_API_KEY),
  });
});

app.post('/api/maya/chat', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'Gemini API key is not configured on the server.',
    });
    return;
  }

  try {
    const body = req.body ?? {};
    const message = sanitizeString(body.message, 4000);
    const language: LanguageCode = ['hinglish', 'english', 'hindi', 'nepali'].includes(body.language)
      ? body.language
      : 'hinglish';
    const mode: PersonalityMode = [
      'girlfriend',
      'best_friend',
      'assistant',
      'study_partner',
      'emotional_support',
      'gaming_companion',
    ].includes(body.mode)
      ? body.mode
      : 'girlfriend';
    const voiceMode: VoiceMode = [
      'romantic',
      'happy',
      'sad',
      'caring',
      'playful',
      'sleepy',
      'serious',
      'excited',
    ].includes(body.voiceMode)
      ? body.voiceMode
      : 'caring';

    const userName = sanitizeString(body.userProfile?.displayName, 80);
    const nickname = sanitizeString(body.userProfile?.nickname, 60);
    const birthday = sanitizeString(body.userProfile?.birthday, 32);
    const memoryConsent = body.memoryConsent !== false;
    const documentText = sanitizeString(body.documentText, 12000);
    const useSearch = Boolean(body.useSearch) || shouldAutoSearch(message);

    const memories = Array.isArray(body.memories)
      ? body.memories
          .slice(0, 30)
          .map((m: Record<string, unknown>) => ({
            category: sanitizeString(m?.category, 32),
            title: sanitizeString(m?.title, 80),
            content: sanitizeString(m?.content, 400),
          }))
          .filter((m: { title: string; content: string }) => m.title && m.content)
      : [];

    const history = Array.isArray(body.history)
      ? body.history.slice(-12).map((h: Record<string, unknown>) => ({
          role: h?.role === 'model' ? 'model' : 'user',
          text: sanitizeString(h?.text, 2000),
        }))
      : [];

    const imageAttachment =
      body.imageAttachment &&
      typeof body.imageAttachment.data === 'string' &&
      typeof body.imageAttachment.mimeType === 'string' &&
      /^image\/(jpeg|jpg|png|webp|gif)$/.test(body.imageAttachment.mimeType)
        ? {
            data: body.imageAttachment.data.slice(0, 8_000_000),
            mimeType: body.imageAttachment.mimeType,
          }
        : null;

    if (!message && !imageAttachment && !documentText) {
      res.status(400).json({ error: 'Please provide a message, image, or document.' });
      return;
    }

    const systemInstruction = buildSystemInstruction({
      language,
      mode,
      voiceMode,
      userName,
      nickname,
      birthday,
      memories,
      memoryConsent,
      documentText,
    });

    // Build chronological stateless input sequence
    const conversationContext = history
      .filter((h: { text: string }) => h.text)
      .map((h: { role: string; text: string }) =>
        h.role === 'user' ? `User: ${h.text}` : `Maya: ${h.text}`
      )
      .join('\n');

    const promptText = [
      conversationContext ? `Recent conversation:\n${conversationContext}\n` : '',
      message ? `User now says: ${message}` : 'User shared an attachment. Please respond warmly and helpfully.',
    ]
      .filter(Boolean)
      .join('\n');

    const input: Array<Record<string, unknown>> = [];
    if (imageAttachment) {
      input.push({
        type: 'image',
        mime_type: imageAttachment.mimeType,
        data: imageAttachment.data,
      });
    }
    input.push({
      type: 'text',
      text: promptText,
    });

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: input as Parameters<typeof ai.interactions.create>[0]['input'],
      system_instruction: systemInstruction,
      ...(useSearch ? { tools: [{ type: 'google_search' }] } : {}),
      store: false,
    });

    const replyText =
      interaction.output_text?.trim() ||
      'Main sun rahi hoon — ek baar phir bolo na, kuch network glitch aa gaya tha.';

    const sources: Array<{ url: string; title: string }> = [];
    const seenUrls = new Set<string>();
    for (const step of interaction.steps ?? []) {
      if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'text') {
            for (const ann of block.annotations ?? []) {
              if (ann.type === 'url_citation' && ann.url && !seenUrls.has(ann.url)) {
                seenUrls.add(ann.url);
                sources.push({
                  url: ann.url,
                  title: ann.title || ann.url,
                });
              }
            }
          }
        }
      }
    }

    res.json({
      reply: replyText,
      sources: sources.slice(0, 6),
      usedSearch: useSearch,
      emotion: voiceMode,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to generate response.';
    console.error('MAYA chat error:', msg);
    const status = msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') ? 429 : 500;
    res.status(status).json({ error: msg });
  }
});

app.post('/api/maya/tts', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({ error: 'Gemini API key is not configured.' });
    return;
  }

  try {
    const body = req.body ?? {};
    const text = sanitizeString(body.text, 1500);
    if (!text) {
      res.status(400).json({ error: 'Text is required for speech synthesis.' });
      return;
    }

    const voiceMode: VoiceMode = [
      'romantic',
      'happy',
      'sad',
      'caring',
      'playful',
      'sleepy',
      'serious',
      'excited',
    ].includes(body.voiceMode)
      ? body.voiceMode
      : 'caring';

    const voice = VALID_VOICES.has(body.voiceName) ? body.voiceName : 'Kore';
    const languageCode =
      body.language === 'hindi'
        ? 'hi-IN'
        : body.language === 'nepali'
          ? 'hi-IN'
          : 'en-IN';

    // Strip markdown formatting for natural spoken flow
    const spokenText = text
      .replace(/```[\s\S]*?```/g, ' Here is the code snippet. ')
      .replace(/[*_#`>~]/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .trim()
      .slice(0, 900);

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: spokenText,
          annotations: [
            {
              type: 'speech_metadata',
              style: VOICE_STYLE_MAP[voiceMode],
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: languageCode,
            voice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'No audio returned from speech model.' });
      return;
    }

    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
      voice,
      emotion: voiceMode,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to synthesize speech.';
    console.error('MAYA TTS error:', msg);
    const status = msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') ? 429 : 500;
    res.status(status).json({ error: msg });
  }
});

app.post('/api/maya/transcribe', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({ error: 'Gemini API key is not configured.' });
    return;
  }

  try {
    const body = req.body ?? {};
    const audioBase64 = sanitizeString(body.audioBase64, 10_000_000);
    const mimeType = sanitizeString(body.mimeType, 64) || 'audio/webm';
    if (!audioBase64) {
      res.status(400).json({ error: 'Audio data is required.' });
      return;
    }

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        {
          type: 'audio',
          data: audioBase64,
          mime_type: mimeType,
        },
        {
          type: 'text',
          text: 'Transcribe this audio accurately. It may contain Hinglish, English, Hindi, or Nepali. Return only the spoken words.',
        },
      ],
      store: false,
    });

    res.json({
      transcript: interaction.output_text?.trim() || '',
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to transcribe audio.';
    console.error('MAYA transcribe error:', msg);
    res.status(500).json({ error: msg });
  }
});

app.post('/api/maya/memory-suggest', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({ error: 'Gemini API key is not configured.' });
    return;
  }

  try {
    const userMessage = sanitizeString(req.body?.userMessage, 1000);
    if (!userMessage || userMessage.length < 10) {
      res.json({ suggestion: null });
      return;
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Extract at most one genuinely important, durable personal fact from this user message that a loving AI companion should ask permission to remember (name/nickname, birthday, favorite thing, preference, important person, goal/dream, milestone, ongoing project). If there is no clear personal fact worth remembering, return found: false.\n\nMessage: "${userMessage}"`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            found: { type: 'boolean' },
            category: {
              type: 'string',
              enum: [
                'identity',
                'birthday',
                'favorites',
                'preferences',
                'people',
                'goals',
                'milestones',
                'projects',
                'moments',
              ],
            },
            title: { type: 'string' },
            content: { type: 'string' },
            importance: { type: 'string', enum: ['core', 'high', 'normal'] },
          },
          required: ['found'],
        },
      },
      store: false,
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{"found":false}');
    if (!parsed.found || !parsed.title || !parsed.content) {
      res.json({ suggestion: null });
      return;
    }

    res.json({
      suggestion: {
        category: parsed.category || 'moments',
        title: String(parsed.title).slice(0, 80),
        content: String(parsed.content).slice(0, 450),
        importance: ['core', 'high', 'normal'].includes(parsed.importance)
          ? parsed.importance
          : 'normal',
      },
    });
  } catch {
    res.json({ suggestion: null });
  }
});

// Serve frontend (Vite dev middleware in dev, static dist in prod)
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.use((_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MAYA AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start MAYA AI server:', err);
  process.exit(1);
});
