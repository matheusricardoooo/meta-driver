import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const services = [
  { name: 'BACKEND', color: '\x1b[33m', cwd: path.join(rootDir, 'backend') },
  { name: 'FRONTEND', color: '\x1b[36m', cwd: path.join(rootDir, 'frontend') },
];

const reset = '\x1b[0m';
const children = [];

function logStream(service, stream, isError = false) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (!line.trim()) continue;
      const prefix = `${service.color}[${service.name}]${reset}`;
      (isError ? console.error : console.log)(`${prefix} ${line}`);
    }
  });
}

for (const service of services) {
  const child = spawn(npmCmd, ['run', 'dev'], {
    cwd: service.cwd,
    shell: process.platform === 'win32',
    stdio: ['inherit', 'pipe', 'pipe'],
  });

  logStream(service, child.stdout, false);
  logStream(service, child.stderr, true);

  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`${service.color}[${service.name}]${reset} encerrado com código ${code}`);
    }
  });

  children.push(child);
}

function shutdown() {
  for (const child of children) {
    if (!child.killed) {
      child.kill('SIGINT');
    }
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
