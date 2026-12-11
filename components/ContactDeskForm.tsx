'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';

export default function ContactDeskForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Pricing Correction');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Enter your name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Enter at least 10 characters describing your inquiry or correction.');
      return;
    }

    setError(null);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="space-y-4 border border-stone-rule bg-limestone p-6">
        <div className="flex items-center gap-2 text-forest">
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="text-sm font-semibold">Inquiry received by the editorial desk.</p>
        </div>
        <p className="text-sm leading-relaxed text-ink-muted">
          Corrections to published SaaS pricing or methodology questions are reviewed within two business days.
        </p>
        <button
          type="button"
          onClick={() => {
            setName('');
            setEmail('');
            setSubject('Pricing Correction');
            setMessage('');
            setSubmitted(false);
          }}
          className="border border-stone-rule bg-ivory px-4 py-2 text-sm font-semibold text-ink transition-colors duration-150 hover:border-forest hover:text-forest"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 border border-stone-rule bg-ivory p-6" noValidate>
      {error && (
        <div role="alert" className="border border-ink bg-limestone px-4 py-2.5 text-sm text-ink">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="contact-name" className="block text-xs font-semibold text-ink">
            Full Name
          </label>
          <input
            id="contact-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-stone-rule bg-ivory px-3 py-2 text-sm text-ink"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="contact-email" className="block text-xs font-semibold text-ink">
            Email Address
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-stone-rule bg-ivory px-3 py-2 text-sm text-ink"
            required
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-subject" className="block text-xs font-semibold text-ink">
          Inquiry Category
        </label>
        <select
          id="contact-subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full border border-stone-rule bg-ivory px-3 py-2 text-sm text-ink"
        >
          <option value="Pricing Correction">Pricing or Benchmark Correction</option>
          <option value="Methodology Inquiry">Testing Methodology Inquiry</option>
          <option value="Compliance & Disclosure">Compliance & Affiliate Disclosure</option>
          <option value="General Editorial">General Editorial Correspondence</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-message" className="block text-xs font-semibold text-ink">
          Message
        </label>
        <textarea
          id="contact-message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full resize-none border border-stone-rule bg-ivory px-3 py-2 text-sm text-ink"
          required
        />
      </div>

      <button
        type="submit"
        className="border border-forest bg-forest px-5 py-2.5 text-sm font-semibold text-ivory transition-colors duration-150 hover:bg-forest-hover"
      >
        Submit to Editorial Desk
      </button>
    </form>
  );
}
