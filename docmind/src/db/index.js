import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Always resolve .env from the project root (docmind/), not the shell CWD
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const dbPath = process.env.DB_PATH || path.join(__dirname, '../../docmind.db');

const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT UNIQUE,
    title TEXT,
    content TEXT,
    added_at INTEGER DEFAULT (strftime('%s','now'))
  );

  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    doc_id INTEGER REFERENCES documents(id),
    question TEXT,
    answer TEXT,
    due_at INTEGER DEFAULT (strftime('%s','now')),
    interval INTEGER DEFAULT 1,
    ease REAL DEFAULT 2.5,
    reps INTEGER DEFAULT 0
  );
`);

export default db;
