'use client';

import { useState } from 'react';
import { CheckCircle2, ChevronDown, Circle, Search } from 'lucide-react';
import type { EditorialPost } from '@/lib/posts-schema';

interface ArticleSeoAssistantProps {
  post: EditorialPost;
  onChange: (patch: Partial<EditorialPost>) => void;
}

export default function ArticleSeoAssistant({
  post,
  onChange,
}: ArticleSeoAssistantProps) {
  const [open, setOpen] = useState(true);

  const effectiveTitle = (post.seoTitle || post.title || '').trim();
  const effectiveDesc = (post.metaDescription || post.excerpt || '').trim();
  const keyword = (post.focusKeyword || '').trim().toLowerCase();

  const headingCount = (post.content.match(/^##\s+/gm) || []).length;
  const wordCount = post.content.trim().split(/\s+/).filter(Boolean).length;

  const checks: { label: string; passed: boolean; hint: string }[] = [
    {
      label: `SEO Title length (${effectiveTitle.length}/60 chars)`,
      passed: effectiveTitle.length >= 35 && effectiveTitle.length <= 68,
      hint: 'Aim for 45–60 characters so Google does not cut it off.',
    },
    {
      label: `Meta description (${effectiveDesc.length}/155 chars)`,
      passed: effectiveDesc.length >= 90 && effectiveDesc.length <= 165,
      hint: 'Write 120–155 compelling characters to boost search CTR.',
    },
    {
      label: keyword
        ? `Focus keyword "${post.focusKeyword}" in title & slug`
        : 'Set a Focus Keyword (e.g., "ogads approval 2027")',
      passed:
        keyword.length > 0 &&
        effectiveTitle.toLowerCase().includes(keyword) &&
        post.slug.toLowerCase().includes(keyword.replace(/\s+/g, '-')),
      hint: 'Include your main 2027 keyword naturally in title and URL slug.',
    },
    {
      label: `Structured ## Headings (${headingCount} found)`,
      passed: headingCount >= 2,
      hint: 'Add at least 2 headings (##) for Table of Contents & AI Overviews.',
    },
    {
      label: 'Quick Verdict box added',
      passed: Boolean(post.verdict && post.verdict.trim().length >= 30),
      hint: '2-sentence direct answer helps win Featured Snippets.',
    },
    {
      label: `FAQ rich schema (${post.faqs?.length ?? 0} questions)`,
      passed: Boolean(post.faqs && post.faqs.length >= 1),
      hint: 'Add 1–3 FAQs to generate FAQPage JSON-LD schema automatically.',
    },
    {
      label: `Cover photo & depth (${wordCount} words)`,
      passed: Boolean(post.imageUrl) && wordCount >= 120,
      hint: 'Include a custom photo and detailed first-hand notes.',
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);

  const scoreBadgeClass =
    score >= 80
      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
      : score >= 55
        ? 'bg-sky-soft text-forest ring-1 ring-sky-border/50'
        : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200';

  return (
    <div className="border-t border-stone-rule pt-4">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 py-1 text-left"
      >
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 text-forest" aria-hidden="true" />
          <span className="text-xs font-bold text-ink">
            Google Top-3 SEO &amp; Search Preview
          </span>
          <span
            className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${scoreBadgeClass}`}
          >
            {score}/100
          </span>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-ink-muted transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="mt-3 space-y-4">
          {/* Live Google SERP Preview */}
          <div className="border border-stone-rule bg-[#FAFAFA] p-4">
            <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
              Live Google Search Snippet Preview
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] text-[#202124]">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-jersey text-[8px] font-bold text-white">
                  IQ
                </span>
                <span className="font-medium">IQTools</span>
                <span className="truncate text-[#5F6368]">
                  › blog › {post.slug || 'your-slug'}
                </span>
              </div>
              <div className="line-clamp-1 text-base font-medium text-[#1A0DAB]">
                {effectiveTitle || 'Article SEO Title'} | IQTools
              </div>
              <p className="line-clamp-2 text-xs leading-relaxed text-[#4D5156]">
                {effectiveDesc ||
                  'Add a clear 120–155 character meta description so Google searchers click your 2027 guide.'}
              </p>
            </div>
          </div>

          {/* SEO Fields */}
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-ink">
                Focus Keyword (Target Google Query)
              </label>
              <input
                type="text"
                value={post.focusKeyword ?? ''}
                onChange={(e) => onChange({ focusKeyword: e.target.value })}
                placeholder="e.g., ogads approval 2027 or best hosting 2027"
                className="w-full border border-stone-rule bg-white px-2.5 py-1.5 text-xs text-ink"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <label className="font-bold text-ink">
                  Custom SEO Title (Optional)
                </label>
                <span className="font-mono text-[10px] text-ink-muted">
                  {effectiveTitle.length} chars
                </span>
              </div>
              <input
                type="text"
                value={post.seoTitle ?? ''}
                onChange={(e) => onChange({ seoTitle: e.target.value })}
                placeholder={post.title}
                className="w-full border border-stone-rule bg-white px-2.5 py-1.5 text-xs text-ink"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <label className="font-bold text-ink">
                  Meta Description (Optional)
                </label>
                <span className="font-mono text-[10px] text-ink-muted">
                  {effectiveDesc.length} chars
                </span>
              </div>
              <textarea
                rows={2}
                value={post.metaDescription ?? ''}
                onChange={(e) => onChange({ metaDescription: e.target.value })}
                placeholder={post.excerpt}
                className="w-full resize-none border border-stone-rule bg-white px-2.5 py-1.5 text-xs text-ink"
              />
            </div>
          </div>

          {/* Actionable Top-3 Checklist */}
          <div className="space-y-1.5 border border-stone-rule bg-white p-3">
            <div className="text-[11px] font-bold text-ink">
              2027 Ranking Checklist ({passedCount}/{checks.length})
            </div>
            <ul className="space-y-1.5">
              {checks.map((item) => (
                <li
                  key={item.label}
                  className="flex items-start gap-2 text-[11px]"
                >
                  {item.passed ? (
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-muted/50"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <span
                      className={
                        item.passed
                          ? 'font-medium text-ink'
                          : 'font-semibold text-ink-muted'
                      }
                    >
                      {item.label}
                    </span>
                    {!item.passed && (
                      <div className="text-[10px] text-ink-muted">
                        {item.hint}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}