import { Command } from 'commander';
import inquirer from 'inquirer';
import chalk from 'chalk';
import db from '../db/index.js';
import { sm2, nextDueAt } from '../sm2/index.js';

export const quizCommand = new Command('quiz')
  .description('Review due questions')
  .action(async () => {
    const now = Math.floor(Date.now() / 1000);

    const due = db.prepare(`
      SELECT q.*, d.title FROM questions q
      JOIN documents d ON d.id = q.doc_id
      WHERE q.due_at <= ?
      ORDER BY q.due_at ASC
    `).all(now);

    if (due.length === 0) {
      console.log(chalk.green('\n✅ No questions due right now. Come back later!\n'));
      return;
    }

    console.log(chalk.cyan(`\n📚 ${due.length} question(s) due for review\n`));

    let correct = 0;

    for (const q of due) {
      console.log(chalk.yellow(`📄 From: ${q.title}`));
      console.log(chalk.white(`\n❓ ${q.question}\n`));

      await inquirer.prompt([{
        type: 'input',
        name: 'attempt',
        message: 'Your answer (press Enter to reveal):'
      }]);

      console.log(chalk.green(`\n✅ Answer: ${q.answer}\n`));

      const { quality } = await inquirer.prompt([{
        type: 'list',
        name: 'quality',
        message: 'How well did you know this?',
        choices: [
          { name: '😵 Completely forgot', value: 0 },
          { name: '😕 Wrong but familiar', value: 1 },
          { name: '😐 Wrong but easy to recall', value: 2 },
          { name: '🙂 Correct with effort', value: 3 },
          { name: '😊 Correct with hesitation', value: 4 },
          { name: '🔥 Perfect recall', value: 5 }
        ]
      }]);

      if (quality >= 3) correct++;

      const result = sm2(q.ease, q.interval, q.reps, quality);
      const due_at = nextDueAt(result.interval);

      db.prepare(`
        UPDATE questions SET
          ease = ?, interval = ?, reps = ?, due_at = ?
        WHERE id = ?
      `).run(result.ease, result.interval, result.reps, due_at, q.id);

      const days = result.interval === 1 ? 'tomorrow' : `in ${result.interval} days`;
      console.log(chalk.gray(`   Next review: ${days}\n`));
      console.log(chalk.gray('─'.repeat(50) + '\n'));
    }

    console.log(chalk.cyan(`\n📊 Session complete: ${correct}/${due.length} correct\n`));
  });
