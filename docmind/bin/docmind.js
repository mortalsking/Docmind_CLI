#!/usr/bin/env node
import { program } from 'commander';
import chalk from 'chalk';
import { addCommand } from '../src/commands/add.js';
import { quizCommand } from '../src/commands/quiz.js';
import { listCommand } from '../src/commands/list.js';
import { statsCommand } from '../src/commands/stats.js';
import { serveCommand } from '../src/commands/serve.js';

function showBanner() {
  console.log(chalk.cyan(`
 ██████╗  ██████╗  ██████╗███╗   ███╗██╗███╗   ██╗██████╗
 ██╔══██╗██╔═══██╗██╔════╝████╗ ████║██║████╗  ██║██╔══██╗
 ██║  ██║██║   ██║██║     ██╔████╔██║██║██╔██╗ ██║██║  ██║
 ██║  ██║██║   ██║██║     ██║╚██╔╝██║██║██║╚██╗██║██║  ██║
 ██████╔╝╚██████╔╝╚██████╗██║ ╚═╝ ██║██║██║ ╚████║██████╔╝
 ╚═════╝  ╚═════╝  ╚═════╝╚═╝     ╚═╝╚═╝╚═╝  ╚═══╝╚═════╝`));
  console.log(chalk.gray('  READ · RETAIN · RECALL') + '  ' + chalk.hex('#334155')('v0.1.0'));
  console.log(chalk.hex('#334155')('  ─────────────────────────────────────────────────────\n'));
}

showBanner();

program
  .name('docmind')
  .description('Local-first reading retention CLI')
  .version('0.1.0');

program.addCommand(addCommand);
program.addCommand(quizCommand);
program.addCommand(listCommand);
program.addCommand(statsCommand);
program.addCommand(serveCommand);

program.parse();
