# Docmind

Local-first reading retention CLI. Capture articles, generate questions via LLM, review via spaced repetition.

## Install
```bash
npm install -g docmind
```

## Usage
- `docmind add <url>`     # capture article
- `docmind quiz`          # review due questions
- `docmind list`          # browse knowledge base
- `docmind stats`         # retention dashboard
- `docmind serve`         # start local server for extensions

## Architecture
- CLI — Commander.js, Inquirer.js
- Local API — Express.js (localhost:7700)
- Database — SQLite via better-sqlite3
- LLM — Groq API (llama-3.1-8b-instant)
- Algorithm — SM-2 spaced repetition
- Browser Extension — Chrome MV3

## Stack
Node.js · Express · SQLite · Groq API · Cheerio · Chrome Extensions API
