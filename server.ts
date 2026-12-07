import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import type { FriendId, MoodOption, MoodVote } from './src/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, '.data');
const MOOD_STORE_PATH = path.join(DATA_DIR, 'mood-votes.json');

const FRIEND_NAMES: Record<FriendId, string> = {
  karthik: 'Karthik',
  madhu: 'Madhu',
  bijesh: 'Bijesh',
  purvika: 'Purvika',
  chikki: 'Chikki',
  anush: 'Anush',
};

const ALLOWED_MOODS = new Set<MoodOption>([
  'Beach hopping',
  'Cafe hopping',
  'Coastal drives',
  'Sunset spots',
  'Party and nightlife',
  'Relaxing',
  'Trying local food',
]);

interface MoodStore {
  votes: Partial<Record<FriendId, MoodVote>>;
  updatedAt: string;
}

function isValidFriendId(id: string): id is FriendId {
  return Object.prototype.hasOwnProperty.call(FRIEND_NAMES, id);
}

function sanitizeMoods(input: unknown): MoodOption[] | null {
  if (!Array.isArray(input)) return null;
  const seen = new Set<MoodOption>();
  for (const item of input) {
    if (typeof item === 'string' && ALLOWED_MOODS.has(item as MoodOption)) {
      seen.add(item as MoodOption);
    }
  }
  return Array.from(seen).slice(0, 7);
}

function loadInitialMoodStore(): MoodStore {
  try {
    if (fs.existsSync(MOOD_STORE_PATH)) {
      const raw = fs.readFileSync(MOOD_STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<MoodStore>;
      if (parsed && parsed.votes && typeof parsed.votes === 'object') {
        const cleanVotes: Partial<Record<FriendId, MoodVote>> = {};
        for (const [k, v] of Object.entries(parsed.votes)) {
          if (isValidFriendId(k) && v && typeof v === 'object') {
            const moods = sanitizeMoods((v as MoodVote).moods) || [];
            cleanVotes[k] = {
              tripId: 'goa-2027',
              friendId: k,
              friendName: FRIEND_NAMES[k],
              moods,
              updatedAt:
                typeof (v as MoodVote).updatedAt === 'string'
                  ? (v as MoodVote).updatedAt
                  : new Date().toISOString(),
            };
          }
        }
        return {
          votes: cleanVotes,
          updatedAt:
            typeof parsed.updatedAt === 'string'
              ? parsed.updatedAt
              : new Date().toISOString(),
        };
      }
    }
  } catch (err) {
    console.warn('Could not load saved mood votes, starting fresh:', err);
  }
  return {
    votes: {},
    updatedAt: new Date().toISOString(),
  };
}

let moodStore: MoodStore = loadInitialMoodStore();
let writeQueue: Promise<void> = Promise.resolve();
const sseClients = new Set<express.Response>();

function persistMoodStore(): Promise<void> {
  moodStore.updatedAt = new Date().toISOString();
  const snapshot = JSON.stringify(moodStore, null, 2);
  writeQueue = writeQueue.then(async () => {
    await fs.promises.mkdir(DATA_DIR, { recursive: true });
    await fs.promises.writeFile(MOOD_STORE_PATH, snapshot, 'utf-8');
  });
  return writeQueue;
}

function broadcastMoodStore() {
  const payload = `data: ${JSON.stringify(moodStore)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch {
      sseClients.delete(client);
    }
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/mood-votes', (_req, res) => {
    res.json(moodStore);
  });

  app.get('/api/mood-votes/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    res.write(`data: ${JSON.stringify(moodStore)}\n\n`);
    sseClients.add(res);

    const keepAlive = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(keepAlive);
        sseClients.delete(res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
  });

  app.put('/api/mood-votes/:friendId', async (req, res) => {
    const { friendId } = req.params;
    if (!isValidFriendId(friendId)) {
      res.status(400).json({ error: 'Unknown character ID.' });
      return;
    }

    const body = req.body as { moods?: unknown };
    const cleanMoods = sanitizeMoods(body?.moods);
    if (cleanMoods === null) {
      res.status(400).json({ error: 'Moods must be an array.' });
      return;
    }

    const nowIso = new Date().toISOString();
    moodStore = {
      votes: {
        ...moodStore.votes,
        [friendId]: {
          tripId: 'goa-2027',
          friendId,
          friendName: FRIEND_NAMES[friendId],
          moods: cleanMoods,
          updatedAt: nowIso,
        },
      },
      updatedAt: nowIso,
    };

    try {
      await persistMoodStore();
      broadcastMoodStore();
      res.json(moodStore);
    } catch (err) {
      console.error('Failed to persist mood votes:', err);
      res.status(500).json({ error: 'Could not save mood picks.' });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LOST & FOUND IN GOA server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
