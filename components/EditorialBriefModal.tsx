'use client';

import { useEffect, useState } from 'react';
import { FileText, X, Check } from 'lucide-react';

interface EditorialBriefModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  'AI Workflow Automation',
  'Email & CRM Funnels',
  'SEO & Search Intelligence',
  'Developer & Ops Infrastructure',
  'Billing & Finance SaaS',
];

export default function EditorialBriefModal({
  isOpen,
  onClose,
}: EditorialBriefModalProps) {
  const [toolName, setToolName] = useState('');
  const [vendorUrl, setVendorUrl] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = toolName.trim();
    const trimmedUrl = vendorUrl.trim();

    if (!trimmedName) {
      setError('Enter the software product name before submitting.');
      return;
    }

    if (
      !trimmedUrl ||
      (!trimmedUrl.startsWith('https://') && !trimmedUrl.startsWith('http://'))
    ) {
      setError('Enter a valid URL beginning with https:// or http://.');
      return;
    }

    setError(null);
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setToolName('');
    setVendorUrl('');
    setCategory(CATEGORIES[0]);
    setNotes('');
    setError(null);
    setSubmitted(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="editorial-brief-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleResetAndClose();
      }}
    >
      <div className="w-full max-w-xl border border-stone-rule bg-ivory">
        <div className="flex items-start justify-between gap-4 border-b border-stone-rule px-6 py-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <FileText
                className="h-5 w-5 shrink-0 text-forest"
                aria-hidden="true"
              />
              <h2
                id="editorial-brief-title"
                className="font-serif text-xl font-semibold text-ink"
              >
                Editorial Brief & Audit Nomination
              </h2>
            </div>
            <p className="text-sm text-ink-muted">
              Nominate a 2027 B2B software tool for independent billing and latency benchmarking.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close modal"
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-stone-rule bg-ivory text-ink transition-colors duration-150 hover:bg-limestone"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-5">
          {submitted ? (
            <div className="space-y-4 border border-stone-rule bg-limestone p-5">
              <div className="flex items-center gap-2 text-forest">
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <p className="text-sm font-semibold">
                  Nomination recorded for editorial review.
                </p>
              </div>
              <p className="text-sm leading-relaxed text-ink-muted">
                <span className="font-semibold text-ink">{toolName}</span> ({category}) has been queued for our Q1 2027 independent verification cycle. Submissions do not guarantee coverage or favorable placement.
              </p>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="border border-forest bg-forest px-4 py-2 text-sm font-semibold text-ivory transition-colors duration-150 hover:bg-forest-hover"
              >
                Return to Index
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="border-b border-stone-rule pb-4 text-xs leading-relaxed text-ink-muted">
                All tools are audited on independently provisioned accounts. Vendor-sponsored rankings are not accepted.
              </div>

              {error && (
                <div
                  role="alert"
                  className="border border-ink bg-limestone px-3.5 py-2.5 text-sm text-ink"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="brief-tool-name"
                    className="block text-xs font-semibold text-ink"
                  >
                    Software Name
                  </label>
                  <input
                    id="brief-tool-name"
                    type="text"
                    value={toolName}
                    onChange={(e) => setToolName(e.target.value)}
                    placeholder="e.g., n8n Cloud"
                    className="w-full border border-stone-rule bg-ivory px-3 py-2 text-sm text-ink placeholder:text-ink-muted/70"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="brief-category"
                    className="block text-xs font-semibold text-ink"
                  >
                    Index Category
                  </label>
                  <select
                    id="brief-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border border-stone-rule bg-ivory px-3 py-2 text-sm text-ink"
                  >
                    {CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="brief-vendor-url"
                  className="block text-xs font-semibold text-ink"
                >
                  Official Pricing or Documentation URL
                </label>
                <input
                  id="brief-vendor-url"
                  type="url"
                  value={vendorUrl}
                  onChange={(e) => setVendorUrl(e.target.value)}
                  placeholder="https://example.com/pricing"
                  className="w-full border border-stone-rule bg-ivory px-3 py-2 text-sm text-ink placeholder:text-ink-muted/70"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="brief-notes"
                  className="block text-xs font-semibold text-ink"
                >
                  Benchmark Focus (Optional)
                </label>
                <textarea
                  id="brief-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Specify workflow volume, billing edge cases, or competing tools to test against."
                  className="w-full resize-none border border-stone-rule bg-ivory px-3 py-2 text-sm text-ink placeholder:text-ink-muted/70"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-stone-rule pt-4">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="border border-stone-rule bg-ivory px-4 py-2 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-limestone"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="border border-forest bg-forest px-4 py-2 text-sm font-semibold text-ivory transition-colors duration-150 hover:bg-forest-hover"
                >
                  Submit Nomination
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
