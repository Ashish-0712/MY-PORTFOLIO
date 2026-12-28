import {ArrowUpRight, CheckCircle2, Mail, Send} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import {PROFILE} from '../data/portfolioData';

type SubmitState =
  | {status: 'idle'}
  | {status: 'submitting'}
  | {status: 'success'; message: string; refId: string}
  | {status: 'error'; message: string};

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitState, setSubmitState] = useState<SubmitState>({status: 'idle'});

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitState({status: 'submitting'});

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name, email, subject, message}),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        id?: string;
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setSubmitState({
          status: 'error',
          message:
            data.error ||
            'Unable to send your message right now. Please try emailing directly.',
        });
        return;
      }

      setSubmitState({
        status: 'success',
        message: data.message || 'Your message has been received.',
        refId: data.id || '',
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setSubmitState({
        status: 'error',
        message:
          'Network error while reaching the server. Please email directly instead.',
      });
    }
  };

  return (
    <section
      id="contact"
      className="relative py-24 lg:py-32 bg-[#050916] border-t border-white/[0.06]"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/45 to-transparent"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Direct channels */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="font-mono text-xs tracking-[0.14em] text-cyan-300">
                06 · Contact
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Have an Idea? Let&apos;s Build Something Extraordinary.
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-slate-300">
                Open to software development internships, AI/ML collaborations, and interesting technical builds.
              </p>

              <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="group flex items-center justify-between gap-4 py-4 text-sm text-slate-200 hover:text-cyan-300 transition-colors"
                >
                  <span className="inline-flex items-center gap-3 min-w-0">
                    <Mail
                      className="h-4 w-4 text-cyan-400 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{PROFILE.email}</span>
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 opacity-60 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 py-4 text-sm text-slate-200 hover:text-cyan-300 transition-colors"
                >
                  <span>LinkedIn Profile</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 opacity-60 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 py-4 text-sm text-slate-200 hover:text-cyan-300 transition-colors"
                >
                  <span>GitHub · Ashish-0712</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 opacity-60 group-hover:opacity-100"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </div>

          {/* Functional backend-connected contact form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="nexus-panel-elevated rounded-2xl p-7 sm:p-9 space-y-5"
              noValidate
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-slate-300 mb-2"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-lg border border-white/15 bg-[#040711]/90 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-slate-300 mb-2"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-white/15 bg-[#040711]/90 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-medium text-slate-300 mb-2"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  maxLength={160}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Project collaboration, internship, or inquiry"
                  className="w-full rounded-lg border border-white/15 bg-[#040711]/90 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-slate-300 mb-2"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={5}
                  maxLength={4000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about what you're building or how I can help..."
                  className="w-full resize-y rounded-lg border border-white/15 bg-[#040711]/90 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none transition-colors"
                />
              </div>

              {submitState.status === 'success' && (
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm text-emerald-100"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                    aria-hidden="true"
                  />
                  <div>
                    <p>{submitState.message}</p>
                    {submitState.refId && (
                      <p className="mt-1 font-mono text-xs text-emerald-200/80">
                        Reference: {submitState.refId}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {submitState.status === 'error' && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-100"
                >
                  {submitState.message}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="text-xs text-slate-400">
                  Validated and processed securely on the server.
                </p>
                <button
                  type="submit"
                  disabled={submitState.status === 'submitting'}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-500 px-6 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {submitState.status === 'submitting'
                      ? 'Sending...'
                      : 'Send Message'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
