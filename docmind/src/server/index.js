import express from 'express';
import cors from 'cors';
import chalk from 'chalk';
import db from '../db/index.js';
import { generateQuestions } from '../llm/index.js';

const app = express();

// Allow requests from the Chrome extension and browser
app.use(cors({
  origin: (origin, cb) => cb(null, true),   // allow all origins incl. chrome-extension://
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json({ limit: '2mb' }));


// Root route welcome
app.get('/', (req, res) => {
  res.send('<h1>📚 Docmind Server is Running!</h1><p>Use the Chrome Extension or CLI commands to interact with your knowledge base.</p>');
});

// Health check
app.get('/ping', (req, res) => {
  res.json({ status: 'ok', app: 'docmind' });
});

// Browser extension hits this
app.post('/capture', async (req, res) => {
  const { url, title, content } = req.body;

  if (!url || !content) {
    return res.status(400).json({ error: 'url and content required' });
  }

  try {
    const existing = db.prepare('SELECT id FROM documents WHERE url = ?').get(url);
    if (existing) {
      return res.json({ status: 'exists', message: 'Already in knowledge base' });
    }

    const questions = await generateQuestions(content);

    const doc = db.prepare(
      'INSERT INTO documents (url, title, content) VALUES (?, ?, ?)'
    ).run(url, title || 'Untitled', content.slice(0, 8000));

    const insert = db.prepare(
      'INSERT INTO questions (doc_id, question, answer) VALUES (?, ?, ?)'
    );

    for (const q of questions) {
      insert.run(doc.lastInsertRowid, q.question, q.answer);
    }

    res.json({ status: 'ok', questions: questions.length });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Extension / VS Code stats endpoint
app.get('/due-count', (req, res) => {
  const now      = Math.floor(Date.now() / 1000);
  const total    = db.prepare('SELECT COUNT(*) as c FROM documents').get().c;
  const due      = db.prepare('SELECT COUNT(*) as c FROM questions WHERE due_at <= ?').get(now).c;
  const reviewed = db.prepare('SELECT COUNT(*) as c FROM questions WHERE reps > 0').get().c;
  const totalQ   = db.prepare('SELECT COUNT(*) as c FROM questions').get().c;
  const retention = totalQ > 0 ? Math.round((reviewed / totalQ) * 100) : 0;
  res.json({ total, due, retention });
});

export function startServer(port = 7700) {
  app.listen(port, () => {
    console.log(chalk.hex('#334155')('  ─────────────────────────────────────'));
    console.log(chalk.cyan('  🚀 Docmind server') + chalk.gray(` → http://localhost:${port}`));
    console.log(chalk.hex('#334155')('  ─────────────────────────────────────\n'));
  });
}
