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
      console.log(chalk.yellow('\n  ⚠  No documents yet. Run: docmind add <url>\n'));
      return;
    }

    console.log(chalk.cyan(`  📚 Knowledge Base`) + chalk.gray(` — ${docs.length} document(s)\n`));
    console.log(chalk.hex('#1e293b')('  ─────────────────────────────────────\n'));

    for (const doc of docs) {
      const date = new Date(doc.added_at * 1000).toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric'
      });

      const retention = doc.total > 0
        ? Math.round(((doc.reviewed || 0) / doc.total) * 100)
        : 0;

      const retColor =
        retention >= 70 ? chalk.green :
        retention >= 40 ? chalk.yellow :
        chalk.red;

      const bar = buildBar(retention);

      console.log(chalk.white(`  ${String(doc.id).padStart(2, '0')}. `) + chalk.hex('#e2e8f0')(doc.title));
      console.log(chalk.hex('#334155')(`      ${doc.url.slice(0, 55)}${doc.url.length > 55 ? '…' : ''}`));
      console.log(
        chalk.hex('#475569')(`      ${bar} `) +
        retColor(`${retention}%`) +
        chalk.hex('#334155')(` · ${doc.total}q · ${date}`)
      );
      console.log();
    }
  });

function buildBar(pct) {
  const filled = Math.round(pct / 10);
  const empty = 10 - filled;
  return chalk.cyan('█'.repeat(filled)) + chalk.hex('#1e293b')('░'.repeat(empty));
}
