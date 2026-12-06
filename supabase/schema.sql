-- Run this SQL in your Supabase SQL Editor to set up the full meeting scheduling & email logging system.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Bookings table
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company TEXT,
  purpose TEXT NOT NULL,
  booking_date DATE NOT NULL,
  time_slot TEXT NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  message TEXT,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Rejected', 'Cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Safe migrations if upgrading an existing bookings table:
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS reference_code TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
UPDATE public.bookings
  SET reference_code = COALESCE(reference_code, 'AB-' || TO_CHAR(created_at, 'YYYYMMDD') || '-' || UPPER(SUBSTRING(id::text, 1, 4)))
  WHERE reference_code IS NULL;
ALTER TABLE public.bookings ALTER COLUMN reference_code SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'bookings_reference_code_key'
  ) THEN
    ALTER TABLE public.bookings ADD CONSTRAINT bookings_reference_code_key UNIQUE (reference_code);
  END IF;
END $$;

ALTER TABLE public.bookings DROP CONSTRAINT IF EXISTS bookings_status_check;
ALTER TABLE public.bookings
  ADD CONSTRAINT bookings_status_check CHECK (status IN ('Pending', 'Confirmed', 'Rejected', 'Cancelled'));

-- Prevent double-booking on the same date & time slot while Pending or Confirmed.
-- Rejected or Cancelled bookings free the slot automatically.
CREATE UNIQUE INDEX IF NOT EXISTS unique_active_booking_slot
  ON public.bookings (booking_date, time_slot)
  WHERE status IN ('Pending', 'Confirmed');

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

-- Prevent duplicate email notifications of the same type for the same booking once sent
CREATE UNIQUE INDEX IF NOT EXISTS unique_sent_email_per_booking_type
  ON public.email_logs (booking_id, email_type)
  WHERE status = 'sent';

-- Enable Row Level Security across all scheduling tables.
-- Server-side Vercel API routes authenticate via SUPABASE_SERVICE_ROLE_KEY.
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.time_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;
