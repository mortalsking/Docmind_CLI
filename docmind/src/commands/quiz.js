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
      SELECT q.*, d.title, d.url FROM questions q
      JOIN documents d ON d.id = q.doc_id
      WHERE q.due_at <= ?
      ORDER BY q.due_at ASC
    `).all(now);

    if (due.length === 0) {
      console.log(chalk.green('\n  ✅ No questions due right now. Come back later!\n'));
      return;
    }

    console.log(chalk.cyan(`  📚 ${due.length} question(s) due for review\n`));
    console.log(chalk.hex('#1e293b')('  ─────────────────────────────────────\n'));

    let correct = 0;
    let idx = 0;

    for (const q of due) {
      idx++;
      console.log(chalk.hex('#475569')(`  [${idx}/${due.length}]  `) + chalk.hex('#94a3b8')(q.title));
      console.log();
      console.log(chalk.yellow('  ❓ ') + chalk.white(q.question));
      console.log();

      await inquirer.prompt([{
        type: 'input',
        name: 'attempt',
        prefix: chalk.hex('#334155')(' ›'),
        message: chalk.hex('#475569')('Your answer (Enter to reveal):'),
      }]);

      console.log();
      console.log(chalk.green('  ✅ Answer: ') + chalk.white(q.answer));
      console.log();

      const { quality } = await inquirer.prompt([{
        type: 'list',
        name: 'quality',
        prefix: chalk.hex('#334155')(' ›'),
        message: chalk.hex('#475569')('How well did you know this?'),
        choices: [
          { name: chalk.red('😵  Completely forgot'), value: 0 },
          { name: chalk.red('😕  Wrong but familiar'), value: 1 },
          { name: chalk.yellow('😐  Wrong but easy to recall'), value: 2 },
          { name: chalk.yellow('🙂  Correct with effort'), value: 3 },
          { name: chalk.green('😊  Correct with hesitation'), value: 4 },
          { name: chalk.green('🔥  Perfect recall'), value: 5 },
        ]
      }]);

      if (quality >= 3) correct++;

      const result = sm2(q.ease, q.interval, q.reps, quality);
      const due_at = nextDueAt(result.interval);

      db.prepare(`
        UPDATE questions SET ease = ?, interval = ?, reps = ?, due_at = ?
        WHERE id = ?
      `).run(result.ease, result.interval, result.reps, due_at, q.id);

      const when = result.interval === 1 ? 'tomorrow' : `in ${result.interval} days`;
      console.log(chalk.hex('#334155')(`  🗓  Next review: ${when}`));
      console.log(chalk.hex('#1e293b')('\n  ─────────────────────────────────────\n'));
    }

    const pct = Math.round((correct / due.length) * 100);
    const scoreColor = pct >= 70 ? chalk.green : pct >= 40 ? chalk.yellow : chalk.red;

    console.log(chalk.cyan('  📊 Session complete'));
    console.log(chalk.gray('  Score: ') + scoreColor(`${correct}/${due.length} correct (${pct}%)\n`));
  });
