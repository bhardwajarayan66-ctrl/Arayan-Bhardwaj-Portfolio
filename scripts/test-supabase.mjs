import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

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

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const anonKey = process.env.VITE_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error('ERROR: Missing SUPABASE_URL (or VITE_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY in .env.');
  process.exit(1);
}

console.log('1. Testing Supabase Admin (service_role) connection & tables...');
const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

const { data: slots, error: slotsErr } = await admin.from('time_slots').select('label, is_active').limit(10);
if (slotsErr) {
  console.error('FAILED querying time_slots:', slotsErr.message);
  process.exit(1);
}
console.log(`   OK: time_slots accessible (${slots.length} rows found).`);

const testRef = `AB-TEST-${Date.now()}`;
const testDate = '2099-12-31';
const testSlot = '10:00 AM – 10:30 AM';

const { data: inserted, error: insertErr } = await admin
  .from('bookings')
  .insert({
    reference_code: testRef,
    visitor_name: 'Supabase Connection Check',
    visitor_email: 'check@example.com',
    meeting_date: testDate,
    meeting_time: testSlot,
    meeting_purpose: 'Connection Test',
    booking_status: 'Pending',
  })
  .select('id, reference_code')
  .single();

if (insertErr) {
  console.error('FAILED inserting test booking:', insertErr.message);
  process.exit(1);
}
console.log(`   OK: Test booking inserted (${inserted.reference_code}).`);

// Verify duplicate active slot constraint
const { error: dupErr } = await admin.from('bookings').insert({
  reference_code: `${testRef}-DUP`,
  visitor_name: 'Duplicate Slot Check',
  visitor_email: 'dup@example.com',
  meeting_date: testDate,
  meeting_time: testSlot,
  meeting_purpose: 'Duplicate Test',
  booking_status: 'Pending',
});

if (!dupErr || dupErr.code !== '23505') {
  console.error('FAILED: Duplicate booking constraint unique_active_booking_slot did not trigger 23505.', dupErr);
  await admin.from('bookings').delete().eq('id', inserted.id);
  process.exit(1);
}
console.log('   OK: Duplicate slot constraint (23505) verified.');

// Clean up test row
await admin.from('bookings').delete().eq('id', inserted.id);
console.log('   OK: Cleaned up temporary test booking.');

if (anonKey) {
  console.log('2. Testing RLS with public anon/publishable key...');
  const anon = createClient(supabaseUrl, anonKey, { auth: { persistSession: false } });
  const { error: anonBookingErr } = await anon.from('bookings').select('id').limit(1);
  if (!anonBookingErr) {
    console.error('WARNING: anon key was able to query bookings! Check RLS/REVOKE statements in supabase/schema.sql.');
    process.exit(1);
  }
  console.log(`   OK: Anonymous read of bookings blocked by RLS/grants (${anonBookingErr.message}).`);

  const { data: publicSlots, error: publicSlotsErr } = await anon.from('time_slots').select('label').limit(5);
  if (publicSlotsErr) {
    console.error('FAILED: anon read of time_slots blocked:', publicSlotsErr.message);
    process.exit(1);
  }
  console.log(`   OK: Public read of active time_slots succeeded (${publicSlots.length} rows).`);
} else {
  console.log('2. Skipped anon RLS check (VITE_SUPABASE_ANON_KEY not set).');
}

console.log('SUCCESS: All live Supabase checks passed!');
