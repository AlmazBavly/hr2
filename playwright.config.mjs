import { randomBytes } from 'node:crypto';
import { defineConfig } from '@playwright/test';

const database = process.env.TEST_DATABASE_URL;
const appUrl = 'http://localhost:3000';
const apiUrl = 'http://localhost:4000/api';

export default defineConfig({
  testDir: './tests/browser',
  use: { baseURL: appUrl, actionTimeout: 10_000, trace: 'retain-on-failure' },
  webServer: [
    ...(database ? [{
      command: 'npm run start:prod -w talentmatch-api',
      url: `${apiUrl}/docs`,
      env: {
        DATABASE_URL: database,
        FRONTEND_URL: appUrl,
        JWT_ACCESS_SECRET: randomBytes(32).toString('hex'),
        JWT_REFRESH_SECRET: randomBytes(32).toString('hex'),
      },
    }] : []),
    { command: 'npm run start -w hr-app', url: appUrl },
  ],
});
