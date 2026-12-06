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

const npmCli = process.env.npm_execpath;
if (!npmCli) {
  console.error('Use npm run dev:demo or npm run dev:local from the project root.');
  process.exit(1);
}

const frontendArgs = ['run', 'dev', '-w', 'hr-app', '--', '--webpack', '--hostname', '127.0.0.1', '--port', '3000'];

function run(command, args, env = process.env) {
  const result = spawnSync(command, args, { env, stdio: 'inherit' });
  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}

function runNpm(args, env) {
  run(process.execPath, [npmCli, ...args], env);
}

if (process.argv.includes('--demo-only')) {
  runNpm([...frontendArgs, ...process.argv.slice(2).filter((arg) => arg !== '--demo-only')], {
    ...process.env,
    NEXT_PUBLIC_ENABLE_DEMO: 'true',
    NEXT_PUBLIC_PERSISTENT_DEMO: 'false',
  });
  process.exit(0);
}

run('docker', ['compose', 'up', '-d', '--wait', 'postgres']);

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

runNpm(['run', 'prisma:generate'], env);
runNpm(['run', 'migrate:deploy'], env);
console.log('TalentMatch: http://localhost:3000');
runNpm(['exec', '--', 'concurrently', '--kill-others-on-fail',
  'npm run dev:api', `npm ${frontendArgs.join(' ')}`], env);
