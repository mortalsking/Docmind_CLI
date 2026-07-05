import { Command } from 'commander';
import chalk from 'chalk';
import db from '../db/index.js';

export const statsCommand = new Command('stats')
  .description('Show your retention stats')
  .action(() => {
    const now = Math.floor(Date.now() / 1000);

    const totalDocs = db.prepare('SELECT COUNT(*) as c FROM documents').get().c;
    const totalQ = db.prepare('SELECT COUNT(*) as c FROM questions').get().c;
    const dueNow = db.prepare('SELECT COUNT(*) as c FROM questions WHERE due_at <= ?').get(now).c;
    const reviewed = db.prepare('SELECT COUNT(*) as c FROM questions WHERE reps > 0').get().c;

    const retention = totalQ > 0
      ? Math.round((reviewed / totalQ) * 100)
      : 0;

    const retColor =
      retention >= 70 ? chalk.green :
      retention >= 40 ? chalk.yellow :
      chalk.red;

    console.log(chalk.cyan('\n📊 Docmind Stats\n'));
    console.log(`  📄 Documents     ${chalk.white(totalDocs)}`);
    console.log(`  ❓ Questions     ${chalk.white(totalQ)}`);
    console.log(`  🔥 Due now       ${chalk.red(dueNow)}`);
    console.log(`  🧠 Retention     ${retColor(retention + '%')}`);
    console.log();
  });
