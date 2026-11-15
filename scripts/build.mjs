import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
// Inherit this cap in Next's build workers as well as the main build process.
// Leave room in an 8 GB container for native allocations and other processes.
const nodeOptions = (process.env.NODE_OPTIONS ?? '')
  .replace(/--max[-_]old[-_]space[-_]size(?:=|\s+)\d+/g, '').trim();
const env = { ...process.env, NODE_OPTIONS: `${nodeOptions} --max-old-space-size=3072`.trim() };

async function run(args) {
  const child = spawn(process.execPath, args, { cwd: root, env, stdio: 'inherit' });
  const stop = signal => child.kill(signal);
  const interrupt = () => stop('SIGINT');
  const terminate = () => stop('SIGTERM');
  process.once('SIGINT', interrupt);
  process.once('SIGTERM', terminate);
  try {
    await new Promise((resolve, reject) => {
      child.once('error', reject);
      child.once('exit', (code, signal) => code === 0 ? resolve() : reject(new Error(`Build step failed (${signal ?? `exit ${code}`}): ${args.join(' ')}`)));
    });
  } finally {
    process.off('SIGINT', interrupt);
    process.off('SIGTERM', terminate);
  }
}

console.log('Production build: 3072 MiB Node heap per process; Webpack cache disabled; module parallelism 4.');
try {
  await run(['node_modules/next/dist/bin/next', 'build', '--webpack']);
  await run(['scripts/check-vercel.mjs']);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
