import { Command } from 'commander';
import chalk from 'chalk';
import db from '../db/index.js';
import { scrapeUrl } from '../scraper/index.js';
import { generateQuestions } from '../llm/index.js';

export const addCommand = new Command('add')
  .description('Add a URL to your knowledge base')
  .argument('<url>', 'Article URL to capture')
  .action(async (url) => {
    try {
      console.log(chalk.cyan('\n  ⏳ Fetching article...'));
      const { title, content } = await scrapeUrl(url);
      console.log(chalk.green('  ✔ Captured: ') + chalk.white(title));

      // Check duplicate
      const existing = db.prepare('SELECT id FROM documents WHERE url = ?').get(url);
      if (existing) {
        console.log(chalk.hex('#334155')('\n  ─────────────────────────────────────'));
        console.log(chalk.yellow('  ⚠  This URL is already in your knowledge base.'));
        console.log(chalk.hex('#334155')('  ─────────────────────────────────────\n'));
        process.exit(0);
      }

      console.log(chalk.cyan('  ⏳ Generating questions via Groq...'));
      const questions = await generateQuestions(content);
      console.log(chalk.green(`  ✔ Generated ${questions.length} questions`));

      // Save document
      const doc = db.prepare(
        'INSERT INTO documents (url, title, content) VALUES (?, ?, ?)'
      ).run(url, title, content);

      // Save questions
      const insert = db.prepare(
        'INSERT INTO questions (doc_id, question, answer) VALUES (?, ?, ?)'
      );

      for (const q of questions) {
        insert.run(doc.lastInsertRowid, q.question, q.answer);
      }

      console.log(chalk.hex('#334155')('\n  ─────────────────────────────────────'));
      console.log(chalk.green('  ✅ Added: ') + chalk.white(`"${title}"`) );
      console.log(chalk.gray(`  ${questions.length} questions queued for review.`));
      console.log(chalk.hex('#334155')('  ─────────────────────────────────────\n'));

    } catch (err) {
      console.error(chalk.red(`\n  ❌ Error: ${err.message}\n`));
      process.exit(1);
    }
  });
