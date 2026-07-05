import { Command } from 'commander';
import { startServer } from '../server/index.js';

export const serveCommand = new Command('serve')
  .description('Start local server for browser/VS Code extension')
  .option('-p, --port <port>', 'Port to run on', '7700')
  .action((options) => {
    startServer(parseInt(options.port));
  });
