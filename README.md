# Arayan Bhardwaj — Personal Portfolio & Meeting Scheduler

A minimal, dark-themed personal portfolio and full-stack meeting booking system built with React, Vite, Tailwind CSS, Lucide icons, Supabase, and Resend.

## Routes

- `/` — Personal Portfolio Homepage (Hero, About, Experience, Projects, Skills, Education & Resume CV bar, Booking section, Contact, Footer)
- `/book` — Dedicated Public Shareable Meeting Booking Page (no login required)
- `/booking-action` — Secure, expiring-token confirmation/rejection page opened from email action buttons
- `/admin` — Private Password-Protected Admin Booking Management Dashboard

## Replacing Placeholders (Important Before Deployment)

1. **Original CV PDF**: Copy your file `Arayan Bhardwaj – CV (Data Analyst).pdf` to `public/resume.pdf`.
   - `View My CV` opens `/resume.pdf` in a browser PDF viewer tab.
   - `Download My CV` downloads it as `Arayan_Bhardwaj_CV.pdf` on desktop and mobile.
2. **Portrait Photograph**: Add your photograph to `src/assets/` and render it inside `src/sections/HeroSection.jsx`.

## Database Setup (Supabase)

1. Create a project in [Supabase](https://supabase.com/).
2. Run the SQL in `supabase/schema.sql` inside the Supabase SQL Editor. This creates:
   - `public.bookings` (`Pending`, `Confirmed`, `Rejected`, `Cancelled`, `phone`, unique `reference_code`, and `unique_active_booking_slot` partial unique index)
   - `public.time_slots` (seeded with the 7 default IST slots; configurable via `/admin`)
   - `public.blocked_dates` (configurable via `/admin`)
   - `public.email_logs` (audit log + `unique_sent_email_per_booking_type` to prevent duplicate email sends)
3. Copy `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from **Project Settings -> API**.

## Resend Setup & Sender Domain Verification

1. **Create a Resend Account & API Key**:
   - Sign in at [resend.com](https://resend.com/) and open **API Keys -> Create API Key**.
   - Grant **Sending access** (scoped to your verified domain if preferred) and copy the key (`re_...`) into `RESEND_API_KEY`.
2. **Verify Your Sender Domain** (Required to email external visitors):
   - In Resend, go to **Domains -> Add Domain** and enter your domain (e.g. `arayanbhardwaj.dev` or a subdomain like `mail.arayanbhardwaj.dev`).
   - Add the DNS records Resend provides (`TXT` for SPF/DKIM and `MX` if prompted) in your domain DNS provider (Cloudflare, Namecheap, GoDaddy, or Vercel DNS).
   - Click **Verify DNS Records** in Resend until status changes to **Verified**.
   - Set `RESEND_FROM_EMAIL="Arayan Bhardwaj <notifications@yourdomain.com>"`.
   - *(Note: Without a verified domain, Resend's `onboarding@resend.dev` sandbox sender can only deliver to the email address of your Resend account and will reject external visitor addresses.)*
3. **Set Notification Email**:
   - `NOTIFICATION_EMAIL=bhardwajarayan66@gmail.com`
4. **Test Actual Email Delivery Locally**:
   ```bash
   cp .env.example .env
   # Fill in RESEND_API_KEY, RESEND_FROM_EMAIL, NOTIFICATION_EMAIL=bhardwajarayan66@gmail.com
   npm run test:email
   ```

## Environment Variables (.env & Vercel)

Never prefix any of these server-side variables with `VITE_`:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `NOTIFICATION_EMAIL=bhardwajarayan66@gmail.com`
- `BOOKING_ACTION_SECRET` (32+ random characters)
- `ADMIN_PASSWORD` (strong password for `/admin`)
- `ADMIN_SESSION_SECRET` (32+ random characters)
- `SITE_URL` (e.g. `https://your-portfolio.vercel.app`)

## Connecting Git & Deploying to Vercel

```bash
git remote add origin https://github.com/bhardwajarayan66-ctrl/<your-portfolio-repo>.git
git branch -M main
git push -u origin main
```

Then import the GitHub repository in [Vercel](https://vercel.com/new) (Framework Preset: **Vite**), add all environment variables above in **Project Settings -> Environment Variables**, and deploy.
