-- Non-destructive migration for Arayan Bhardwaj Portfolio Scheduling System
-- Safe to run on an existing Supabase project without deleting existing tables or data.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Bookings table
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT NOT NULL UNIQUE,
  visitor_name TEXT NOT NULL,
  visitor_email TEXT NOT NULL,
  visitor_phone TEXT,
  company TEXT,
  meeting_date DATE NOT NULL,
  meeting_time TEXT NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  meeting_purpose TEXT NOT NULL,
  additional_message TEXT,
  meeting_link TEXT,
  booking_status TEXT NOT NULL DEFAULT 'Pending' CHECK (booking_status IN ('Pending', 'Confirmed', 'Rejected', 'Cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Non-destructive column additions in case a prior bookings table already exists
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS reference_code TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS visitor_name TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS visitor_email TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS visitor_phone TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS company TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS meeting_date DATE;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS meeting_time TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata';
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS meeting_purpose TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS additional_message TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS meeting_link TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS booking_status TEXT NOT NULL DEFAULT 'Pending';
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

UPDATE public.bookings
  SET reference_code = COALESCE(reference_code, 'AB-' || TO_CHAR(created_at, 'YYYYMMDD') || '-' || UPPER(SUBSTRING(id::text, 1, 4)))
  WHERE reference_code IS NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'bookings_reference_code_key'
  ) THEN
    ALTER TABLE public.bookings ADD CONSTRAINT bookings_reference_code_key UNIQUE (reference_code);
  END IF;
END $$;

ALTER TABLE public.bookings DROP CONSTRAINT IF EXISTS bookings_booking_status_check;
ALTER TABLE public.bookings
  ADD CONSTRAINT bookings_booking_status_check
  CHECK (booking_status IN ('Pending', 'Confirmed', 'Rejected', 'Cancelled'));

-- Indexes for availability lookups & admin filtering
CREATE INDEX IF NOT EXISTS idx_bookings_meeting_date
  ON public.bookings (meeting_date);

CREATE INDEX IF NOT EXISTS idx_bookings_status_date
  ON public.bookings (booking_status, meeting_date);

-- Prevent duplicate bookings on the same date & time slot while Pending or Confirmed.
-- Rejected or Cancelled bookings automatically free the slot.
CREATE UNIQUE INDEX IF NOT EXISTS unique_active_booking_slot
  ON public.bookings (meeting_date, meeting_time)
  WHERE booking_status IN ('Pending', 'Confirmed');

-- 2. Configurable Time Slots table
CREATE TABLE IF NOT EXISTS public.time_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.time_slots (label, sort_order, is_active) VALUES
  ('10:00 AM – 10:30 AM', 1, TRUE),
  ('11:00 AM – 11:30 AM', 2, TRUE),
  ('12:00 PM – 12:30 PM', 3, TRUE),
  ('2:00 PM – 2:30 PM', 4, TRUE),
  ('3:00 PM – 3:30 PM', 5, TRUE),
  ('4:00 PM – 4:30 PM', 6, TRUE),
  ('5:00 PM – 5:30 PM', 7, TRUE)
ON CONFLICT (label) DO NOTHING;

-- 3. Blocked Dates table
CREATE TABLE IF NOT EXISTS public.blocked_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blocked_date DATE NOT NULL UNIQUE,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Email Delivery Logs table (audit trail + duplicate email prevention)
CREATE TABLE IF NOT EXISTS public.email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
  email_type TEXT NOT NULL,
  recipient TEXT NOT NULL,
  subject TEXT NOT NULL,
  provider_message_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('sent', 'failed')),
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_logs_booking_id
  ON public.email_logs (booking_id);

-- Prevent duplicate email notifications of the same type for the same booking once sent
CREATE UNIQUE INDEX IF NOT EXISTS unique_sent_email_per_booking_type
  ON public.email_logs (booking_id, email_type)
  WHERE status = 'sent';

-- 5. Row Level Security (RLS) & Data API Grants
-- Anonymous visitors CANNOT read, update, or delete any booking rows or email logs.
-- Privileged operations execute via server-side API routes using SUPABASE_SERVICE_ROLE_KEY.
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.time_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.bookings FROM anon, authenticated;
REVOKE ALL ON public.email_logs FROM anon, authenticated;

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bookings, public.time_slots, public.blocked_dates, public.email_logs TO service_role;
GRANT SELECT ON public.time_slots TO anon, authenticated;
GRANT SELECT ON public.blocked_dates TO anon, authenticated;

DROP POLICY IF EXISTS "Allow public read of active time slots" ON public.time_slots;
CREATE POLICY "Allow public read of active time slots"
  ON public.time_slots
  FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

DROP POLICY IF EXISTS "Allow public read of blocked dates" ON public.blocked_dates;
CREATE POLICY "Allow public read of blocked dates"
  ON public.blocked_dates
  FOR SELECT
  TO anon, authenticated
  USING (TRUE);
