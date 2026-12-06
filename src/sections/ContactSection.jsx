import { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Github,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Send,
} from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Reveal from '../components/Reveal';
import { PROFILE } from '../data/portfolioData';

export default function ContactSection() {
  const [copied, setCopied] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 2) {
      setErrorMsg('Please enter a subject.');
      return;
    }
    if (message.trim().length < 10) {
      setErrorMsg('Please enter a message of at least 10 characters.');
      return;
    }

    setSending(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || 'Could not send message. You can email directly instead.');
        return;
      }

      setSuccessMsg(data.message || 'Message sent successfully!');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setErrorMsg('Unable to reach the contact server. Please email directly.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="contact"
      className="border-b border-white/[0.07] bg-[#0d0d10] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Contact"
            title="Get in Touch"
            subtitle="Open to internships, data analytics projects, collaborations, and meaningful conversations."
            icon={MessageSquare}
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Direct Details */}
          <Reveal className="space-y-4 lg:col-span-5">
            {/* Email Card */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#121216] p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.1] bg-zinc-900 text-zinc-200">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-zinc-400">Direct Email</p>
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="text-sm font-semibold text-zinc-100 hover:underline"
                    >
                      {PROFILE.email}
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.2] hover:text-white"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={`mailto:${PROFILE.email}`}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Compose Email</span>
              </a>
            </div>

            {/* GitHub & Location Card */}
            <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#121216] p-5">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#0b0b0e] px-4 py-3 text-sm transition-colors hover:border-white/[0.18]"
              >
                <span className="inline-flex items-center gap-3 font-medium text-zinc-200">
                  <Github className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                  <span>GitHub Profile</span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-zinc-400" aria-hidden="true" />
              </a>

              <div className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#0b0b0e] px-4 py-3 text-sm">
                <MapPin className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
                <div>
                  <p className="text-xs text-zinc-400">Location</p>
                  <p className="text-sm font-medium text-zinc-200">{PROFILE.fullLocation}</p>
                </div>
              </div>

              <a
                href="#book-meeting"
                className="flex items-center justify-between rounded-xl border border-white/[0.1] bg-zinc-900 px-4 py-3 text-sm font-medium text-zinc-100 transition-colors hover:border-white/[0.22] hover:bg-zinc-800"
              >
                <span className="inline-flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-zinc-300" aria-hidden="true" />
                  <span>Book a Meeting</span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-zinc-400" aria-hidden="true" />
              </a>
            </div>
          </Reveal>

          {/* Right Column: Contact Form */}
          <Reveal delay={90} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-white/[0.08] bg-[#121216] p-6 sm:p-8"
            >
              <h3 className="text-lg font-semibold text-zinc-100">Send a Direct Message</h3>
              <p className="mt-1 text-xs text-zinc-400">
                Fill out the form below and your inquiry will be delivered straight to my inbox.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-zinc-300">
                    Your Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rohan Verma"
                    className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-zinc-300">
                    Email Address <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. rohan@company.com"
                    className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="contact-subject" className="block text-xs font-medium text-zinc-300">
                  Subject <span className="text-rose-400">*</span>
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Data Analyst Internship Opportunity"
                  className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none"
                />
              </div>

              <div className="mt-4">
                <label htmlFor="contact-message" className="block text-xs font-medium text-zinc-300">
                  Message <span className="text-rose-400">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here..."
                  className="mt-1.5 w-full rounded-lg border border-white/[0.1] bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none"
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div
                  role="status"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>{successMsg}</span>
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {sending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
