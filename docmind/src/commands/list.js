import { Command } from 'commander';
import chalk from 'chalk';
import db from '../db/index.js';

export const listCommand = new Command('list')
  .description('List all saved documents')
  .action(() => {
    const docs = db.prepare(`
      SELECT d.id, d.title, d.url, d.added_at,
        COUNT(q.id) as total,
        SUM(CASE WHEN q.reps > 0 THEN 1 ELSE 0 END) as reviewed
      FROM documents d
      LEFT JOIN questions q ON q.doc_id = d.id
      GROUP BY d.id
      ORDER BY d.added_at DESC
    `).all();

    if (docs.length === 0) {
      console.log(chalk.yellow('\n⚠ No documents yet. Run: docmind add <url>\n'));
      return;
    }

    console.log(chalk.cyan(`\n📚 Your Knowledge Base (${docs.length} docs)\n`));

    for (const doc of docs) {
      const date = new Date(doc.added_at * 1000).toLocaleDateString();
      const retention = doc.total > 0
        ? Math.round((doc.reviewed / doc.total) * 100)
        : 0;

      const retColor =
        retention >= 70 ? chalk.green :
        retention >= 40 ? chalk.yellow :
        chalk.red;

      console.log(chalk.white(`  ${doc.id}. ${doc.title}`));
      console.log(chalk.gray(`     ${doc.url}`));
      console.log(`     ${retColor(`${retention}% reviewed`)} ${chalk.gray(`· ${doc.total} questions · added ${date}`)}`);
      console.log();
    }
  });
