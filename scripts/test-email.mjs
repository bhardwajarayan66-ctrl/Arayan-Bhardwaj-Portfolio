import fs from 'node:fs';
import path from 'node:path';
import { getResendConfig, sendResendEmail } from '../lib/serverBookingUtils.js';

// Load .env if present (supports running `node scripts/test-email.mjs` directly)
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const idx = trimmed.indexOf('=');
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

const { resend, ownerEmail, fromEmail } = getResendConfig();

if (!resend) {
  console.error('ERROR: RESEND_API_KEY is not set in .env or environment variables.');
  console.error('Copy .env.example to .env and add RESEND_API_KEY, RESEND_FROM_EMAIL, and NOTIFICATION_EMAIL.');
  process.exit(1);
}

console.log(`Sending test notification email to ${ownerEmail} from ${fromEmail}...`);

const result = await sendResendEmail(
  resend,
  {
    from: fromEmail,
    to: [ownerEmail],
    subject: 'Test Meeting Notification – Portfolio Website',
    text: [
      'This is a live Resend email delivery test from Arayan Bhardwaj Portfolio.',
      `Target NOTIFICATION_EMAIL: ${ownerEmail}`,
      `Sender: ${fromEmail}`,
      `Timestamp: ${new Date().toISOString()}`,
    ].join('\n'),
  },
  'cli-live-email-test'
);

if (!result.ok) {
  console.error('FAILED:', result.error);
  process.exit(1);
}

console.log(`SUCCESS: Test email delivered! Resend Message ID: ${result.id}`);
