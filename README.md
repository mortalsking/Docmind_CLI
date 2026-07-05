# Docmind

Docmind is a local-first reading retention system. It allows you to save articles directly from your web browser, automatically generate review questions using LLMs (Large Language Models), and study them later using the SM-2 spaced repetition algorithm.

The project consists of two components:
1. **Docmind CLI**: A command-line interface to browse documents, view stats, and take quiz reviews.
2. **Docmind Chrome Extension**: A browser extension to capture page content and send it to your local knowledge base with one click.

---

## Features

- **Local-first Storage**: Runs completely on your machine using a local SQLite database.
- **AI Question Generation**: Uses the Groq API (Llama 3.1 8B model) to automatically generate 5 targeted question-answer pairs for every captured article.
- **Spaced Repetition (SM-2)**: Adapts study intervals based on how well you remember the answers.
- **Easy Browser Integration**: Extension captures title, URL, and article content automatically.

---

## Project Structure

```text
├── docmind/                # Command-Line Interface (CLI) source code
│   ├── bin/                # CLI executable entrypoint
│   ├── src/
│   │   ├── commands/       # CLI commands (add, list, stats, quiz, serve)
│   │   ├── db/             # SQLite database configuration and schema
│   │   ├── llm/            # Groq API integration for question generation
│   │   ├── scraper/        # Article scraping utility (Cheerio)
│   │   └── sm2/            # SuperMemo-2 (SM-2) algorithm implementation
├── docmind-extension/      # Chrome Extension source code (manifest v3)
```

---

## Installation & Setup

### Prerequisites
- Node.js (version 18 or newer recommended)
- A Groq API Key (get one from [console.groq.com](https://console.groq.com/))

### 1. CLI Setup
Navigate to the `docmind` directory, install the dependencies, and link the command globally:

```bash
cd docmind
npm install
npm link
```

### 2. Configure Environment Variables
Create a `.env` file inside the `docmind` directory:

```env
GROQ_API_KEY=your_groq_api_key_here
DB_PATH=./docmind.db
```

### 3. Load Chrome Extension
1. Open Google Chrome and navigate to `chrome://extensions`.
2. Enable **Developer mode** in the top-right corner.
3. Click **Load unpacked** in the top-left corner.
4. Select the `docmind-extension` directory from your computer.

---

## Usage

### 1. Run the Local Server
Start the local server so the Chrome extension can communicate with the SQLite database:

```bash
docmind serve
```
The server will run on `http://localhost:7700`.

### 2. Capture Articles
Open any article in Chrome, click the Docmind extension icon, and click **Capture this page**. The page will be scraped, questions will be generated via Groq, and both will be stored in your local database.

### 3. Review via CLI
Open a new terminal window to use CLI commands:

- **Add an article directly from CLI**:
  ```bash
  docmind add <url>
  ```
- **List captured documents**:
  ```bash
  docmind list
  ```
- **Show learning stats**:
  ```bash
  docmind stats
  ```
- **Start a quiz session**:
  ```bash
  docmind quiz
  ```
  The quiz will guide you through due questions, prompt you to reveal the answer, and update intervals based on your response quality (0 to 5).
