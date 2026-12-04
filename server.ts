import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { INITIAL_GOA_PLACES, DEFAULT_SOUTH_GOA_STOPS } from './src/data/tripData';
import type { Expense, GoaPlace, RoadStop } from './src/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(__dirname, '.data');
const STORE_PATH = path.join(DATA_DIR, 'goa-trip-store.json');

interface TripStore {
  places: GoaPlace[];
  stops: RoadStop[];
  expenses: Expense[];
  updatedAt: string;
}

function loadInitialStore(): TripStore {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<TripStore>;
      return {
        places: Array.isArray(parsed.places) && parsed.places.length > 0 ? parsed.places : INITIAL_GOA_PLACES,
        stops: Array.isArray(parsed.stops) && parsed.stops.length > 0 ? parsed.stops : DEFAULT_SOUTH_GOA_STOPS,
        expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
    }
  } catch (err) {
    console.warn('Could not read existing trip store, initializing fresh data:', err);
  }

  return {
    places: INITIAL_GOA_PLACES,
    stops: DEFAULT_SOUTH_GOA_STOPS,
    expenses: [],
    updatedAt: new Date().toISOString(),
  };
}

let store: TripStore = loadInitialStore();
let writeQueue: Promise<void> = Promise.resolve();

function persistStore(): Promise<void> {
  store.updatedAt = new Date().toISOString();
  const snapshot = JSON.stringify(store, null, 2);
  writeQueue = writeQueue.then(async () => {
    await fs.promises.mkdir(DATA_DIR, { recursive: true });
    await fs.promises.writeFile(STORE_PATH, snapshot, 'utf-8');
  });
  return writeQueue;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, updatedAt: store.updatedAt });
  });

  // Shared Goa Wishlist Places
  app.get('/api/places', (_req, res) => {
    res.json({ places: store.places, updatedAt: store.updatedAt });
  });

  app.post('/api/places', async (req, res) => {
    const body = req.body as Partial<GoaPlace>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const region = body.region === 'North Goa' ? 'North Goa' : 'South Goa';
    if (!name) {
      res.status(400).json({ error: 'Place name is required.' });
      return;
    }

    const newPlace: GoaPlace = {
      id: `place-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      region,
      name,
      category: body.category || 'Cafe',
      photoUrl: typeof body.photoUrl === 'string' && body.photoUrl.trim() ? body.photoUrl.trim() : undefined,
      mapsUrl:
        typeof body.mapsUrl === 'string' && /^https?:\/\//i.test(body.mapsUrl.trim())
          ? body.mapsUrl.trim()
          : `https://maps.google.com/?q=${encodeURIComponent(`${name} ${region} Goa`)}`,
      budget: typeof body.budget === 'string' && body.budget.trim() ? body.budget.trim() : 'Pay as we go',
      suggestedBy: body.suggestedBy || 'karthik',
      notes: typeof body.notes === 'string' && body.notes.trim() ? body.notes.trim() : 'Added to our Goa notebook.',
      votes: 1,
      isFavorite: false,
      isVisited: false,
      createdAt: new Date().toISOString(),
    };

    store.places = [newPlace, ...store.places];
    await persistStore();
    res.status(201).json({ place: newPlace, places: store.places });
  });

  app.patch('/api/places/:id', async (req, res) => {
    const { id } = req.params;
    const { action } = req.body as { action?: string };
    let found = false;

    store.places = store.places.map((p) => {
      if (p.id !== id) return p;
      found = true;
      if (action === 'vote') {
        return { ...p, votes: p.votes + 1 };
      }
      if (action === 'unvote') {
        return { ...p, votes: Math.max(0, p.votes - 1) };
      }
      if (action === 'toggleFavorite') {
        return { ...p, isFavorite: !p.isFavorite };
      }
      if (action === 'toggleVisited') {
        return { ...p, isVisited: !p.isVisited };
      }
      return p;
    });

    if (!found) {
      res.status(404).json({ error: 'Place not found.' });
      return;
    }

    await persistStore();
    res.json({ places: store.places });
  });

  app.delete('/api/places/:id', async (req, res) => {
    const { id } = req.params;
    store.places = store.places.filter((p) => p.id !== id);
    await persistStore();
    res.json({ places: store.places });
  });

  // Shared South Goa road stops
  app.get('/api/stops', (_req, res) => {
    res.json({ stops: store.stops });
  });

  app.patch('/api/stops/:id', async (req, res) => {
    const { id } = req.params;
    const { name, note } = req.body as { name?: string; note?: string };
    store.stops = store.stops.map((s) =>
      s.id === id
        ? {
            ...s,
            name: typeof name === 'string' && name.trim() ? name.trim() : s.name,
            note: typeof note === 'string' ? note.trim() : s.note,
          }
        : s
    );
    await persistStore();
    res.json({ stops: store.stops });
  });

  // Shared Expense Ledger
  app.get('/api/expenses', (_req, res) => {
    res.json({ expenses: store.expenses });
  });

  app.post('/api/expenses', async (req, res) => {
    const expense = req.body as Expense;
    if (!expense || !expense.title || !Number.isFinite(expense.amount)) {
      res.status(400).json({ error: 'Invalid expense payload.' });
      return;
    }
    store.expenses = [expense, ...store.expenses];
    await persistStore();
    res.status(201).json({ expenses: store.expenses });
  });

  app.delete('/api/expenses/:id', async (req, res) => {
    const { id } = req.params;
    store.expenses = store.expenses.filter((e) => e.id !== id);
    await persistStore();
    res.json({ expenses: store.expenses });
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
