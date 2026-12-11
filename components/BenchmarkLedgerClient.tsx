'use client';

import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { BenchmarkRow } from '@/lib/editorial-data';

interface BenchmarkLedgerClientProps {
  rows: BenchmarkRow[];
}

export default function BenchmarkLedgerClient({
  rows,
}: BenchmarkLedgerClientProps) {
  const categories = [
    'All Categories',
    ...Array.from(new Set(rows.map((r) => r.category))),
  ];
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredRows = rows.filter((row) => {
    const matchesCategory =
      selectedCategory === 'All Categories' || row.category === selectedCategory;
    const query = searchTerm.trim().toLowerCase();
    const matchesQuery =
      query.length === 0 ||
      row.toolName.toLowerCase().includes(query) ||
      row.category.toLowerCase().includes(query) ||
      row.auditVerdict.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-stone-rule pb-5 lg:flex-row lg:items-center">
        <div
          role="tablist"
          aria-label="Filter benchmarks by category"
          className="flex flex-wrap items-center gap-2"
        >
          {categories.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 whitespace-nowrap border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                  isActive
                    ? 'border-forest bg-forest text-ivory'
                    : 'border-stone-rule bg-ivory text-ink-muted hover:border-ink hover:text-ink'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="w-full lg:w-64">
          <label htmlFor="benchmark-search" className="sr-only">
            Filter software tools
          </label>
          <input
            id="benchmark-search"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by tool or verdict"
            className="w-full border border-stone-rule bg-ivory px-3 py-1.5 text-sm text-ink placeholder:text-ink-muted/70"
          />
        </div>
      </div>

      {filteredRows.length === 0 ? (
        <div className="border border-stone-rule bg-limestone/50 px-6 py-10 text-sm text-ink-muted">
          No records found.
        </div>
      ) : (
        <div className="overflow-x-auto border border-stone-rule bg-ivory">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-rule bg-limestone text-xs font-semibold text-ink">
                <th scope="col" className="px-4 py-3">
                  Software
                </th>
                <th scope="col" className="px-4 py-3">
                  Category
                </th>
                <th scope="col" className="px-4 py-3">
                  Audited Tier
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Monthly Cost
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Unit Rate
                </th>
                <th scope="col" className="px-4 py-3">
                  Self-Host
                </th>
                <th scope="col" className="px-4 py-3">
                  Verified
                </th>
                <th scope="col" className="px-4 py-3">
                  Link Type
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-rule">
              {filteredRows.map((row) => (
                <tr key={row.id} className="align-top">
                  <td className="px-4 py-4">
                    <a
                      href={row.officialUrl}
                      target="_blank"
                      rel={
                        row.isAffiliatePartner
                          ? 'sponsored noopener noreferrer'
                          : 'noopener noreferrer'
                      }
                      className="inline-flex items-center gap-1 font-semibold text-ink transition-colors duration-150 hover:text-forest hover:underline hover:underline-offset-4"
                    >
                      <span>{row.toolName}</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                        aria-hidden="true"
                      />
                    </a>
                    <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-muted">
                      {row.auditVerdict}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-muted">
                    {row.category}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-xs text-ink">
                    {row.tierLabel}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-right font-mono text-sm font-semibold tabular-nums text-forest">
                    {row.monthlyCostUsd}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-right font-mono text-xs tabular-nums text-ink">
                    {row.costPer10kOps}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-xs text-ink">
                    {row.selfHostOption}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 font-mono text-xs tabular-nums text-ink-muted">
                    {row.verifiedDate}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-muted">
                    {row.isAffiliatePartner ? 'Partner (sponsored)' : 'Direct'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
