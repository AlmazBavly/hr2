import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

// Keep sessions and fictional accounts stable across normal local restarts.
const configPath = new URL('../.env.talentmatch-local.json', import.meta.url);

function loadLocalConfig() {
  try {
    return JSON.parse(readFileSync(configPath, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const config = {
    accessSecret: randomBytes(32).toString('hex'),
    refreshSecret: randomBytes(32).toString('hex'),
    accountId: randomBytes(8).toString('hex'),
    password: randomBytes(24).toString('hex'),
  };
  writeFileSync(configPath, JSON.stringify(config, null, 2), { mode: 0o600, flag: 'wx' });
  return config;
}

const config = loadLocalConfig();
const demoEnabled = process.env.NEXT_PUBLIC_ENABLE_DEMO ?? 'true';
const env = {
  ...process.env,
  DATABASE_URL: 'postgresql://postgres:postgres@127.0.0.1:5432/talentmatch?schema=public',
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || config.accessSecret,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || config.refreshSecret,
  FRONTEND_URL: 'http://localhost:3000',
  NEXT_PUBLIC_API_URL: 'http://localhost:4000/api',
  NEXT_PUBLIC_ENABLE_DEMO: demoEnabled,
  NEXT_PUBLIC_PERSISTENT_DEMO: demoEnabled,
  TALENTMATCH_DEMO_ACCOUNT_ID: config.accountId,
  TALENTMATCH_DEMO_PASSWORD: config.password,
  TALENTMATCH_API_HOST: '127.0.0.1',
  PORT: '4000',
};

function run(command, args) {
  const result = spawnSync(command, args, { env, stdio: 'inherit' });
  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run('docker', ['compose', 'up', '-d', '--wait', 'postgres']);
run('npm', ['run', 'prisma:generate']);
run('npm', ['run', 'migrate:deploy']);
console.log('TalentMatch: http://localhost:3000');
run('npm', ['exec', '--', 'concurrently', '--kill-others-on-fail',
  'npm run dev:api', 'npm run dev -w hr-app -- --hostname 127.0.0.1 --port 3000']);
