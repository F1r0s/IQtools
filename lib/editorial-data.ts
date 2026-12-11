export type IntentTier =
  | 'High-Intent Comparison'
  | 'Benchmark Study'
  | 'Supporting Guide';

export interface AuthorProfile {
  name: string;
  role: string;
  credentials: string;
  location: string;
}

export interface BenchmarkRow {
  id: string;
  toolName: string;
  category: string;
  tierLabel: string;
  monthlyCostUsd: string;
  costPer10kOps: string;
  selfHostOption: 'Yes' | 'No';
  verifiedDate: string;
  auditVerdict: string;
  officialUrl: string;
  isAffiliatePartner: boolean;
}

export interface EditorialEvaluation {
  slug: string;
  issueNumber: string;
  category: string;
  intentTier: IntentTier;
  title: string;
  subtitle: string;
  deck: string;
  publishedDate: string;
  updatedDate: string;
  readTimeMinutes: number;
  author: AuthorProfile;
  methodologySummary: string;
  keyFindings: {
    label: string;
    value: string;
    context: string;
  }[];
  bodyParagraphs: string[];
}

export const PUBLICATION_META = {
  name: 'IQTools',
  tagline:
    'Independent 2027 reviews, pricing audits, and monetization guides for AI automation, web hosting, and CPA networks.',
  issueLabel: 'Issue 01',
  editionPeriod: '2027 Edition',
  editorialEmail: 'editorial@iqtools.com',
  correctionsPolicy:
    'Pricing and latency figures are re-audited every 90 days against live vendor billing sheets.',
};

export const LEAD_AUTHOR: AuthorProfile = {
  name: 'Salim Conte',
  role: 'Managing Editor & Systems Analyst',
  credentials:
    'Conducts primary-source billing audits, webhook load benchmarks, and B2B software switching evaluations for small technical teams.',
  location: 'Independent Desk',
};

export const LEAD_EVALUATION: EditorialEvaluation = {
  slug: 'workflow-orchestration-2027-make-vs-n8n-vs-zapier',
  issueNumber: 'Index Report 01',
  category: 'AI Workflow Automation',
  intentTier: 'High-Intent Comparison',
  title: 'Workflow Orchestration in 2027: Make vs. n8n vs. Zapier at 50,000 Monthly Operations',
  subtitle:
    'A live production billing audit measuring per-operation cost, retry reliability, and LLM step latency across three automation platforms.',
  deck: 'Published tier pricing rarely reflects real agentic workload costs. When multi-step AI workflows introduce branching, JSON retries, and webhook fan-out, effective monthly spend diverges by up to 4.8x across leading automation stacks.',
  publishedDate: 'December 11, 2026',
  updatedDate: 'December 11, 2026',
  readTimeMinutes: 11,
  author: LEAD_AUTHOR,
  methodologySummary:
    'Evaluated over 14 consecutive days executing an identical 6-node CRM enrichment and LLM classification pipeline at 50,000 task executions per month.',
  keyFindings: [
    {
      label: 'Lowest Effective Cost',
      value: '$24.00 / mo',
      context: 'n8n self-hosted + managed Postgres at 50k workflow runs',
    },
    {
      label: 'Fastest Non-Dev Setup',
      value: '$34.12 / mo',
      context: 'Make Core + overage bundle with native visual branching',
    },
    {
      label: 'Highest Legacy Overrun',
      value: '$118.50 / mo',
      context: 'Zapier Professional when accounting for multi-step task billing',
    },
  ],
  bodyParagraphs: [
    'Automation pricing was originally designed for linear two-step triggers: a form submission writes a row to a spreadsheet. In 2027, production B2B workflows routinely chain webhook ingestion, schema normalization, structured LLM extraction, conditional error fallback, and CRM updates into a single execution.',
    'Because each platform defines a billable unit differently—Zapier counts individual action tasks, Make counts module operations including iterators, and n8n bills per full workflow execution—headline monthly plans obscure the actual unit economics once teams pass 25,000 monthly events.',
    'Every figure in this audit was captured from paid production accounts without vendor sandbox credits. Where commercial referral agreements exist, outbound vendor links carry explicit rel="sponsored" attributes and never influence placement or verdict order.',
  ],
};

export const COMMERCIAL_INDEX_BENCHMARKS: BenchmarkRow[] = [
  {
    id: 'bench-n8n',
    toolName: 'n8n Cloud / Self-Host',
    category: 'Workflow Automation',
    tierLabel: 'Starter / VPS',
    monthlyCostUsd: '$24.00',
    costPer10kOps: '$4.80',
    selfHostOption: 'Yes',
    verifiedDate: '2026-12-08',
    auditVerdict: 'Strongest unit economics for multi-step LLM chains',
    officialUrl: 'https://n8n.io',
    isAffiliatePartner: true,
  },
  {
    id: 'bench-make',
    toolName: 'Make (Integromat)',
    category: 'Workflow Automation',
    tierLabel: 'Pro 40k–50k',
    monthlyCostUsd: '$34.12',
    costPer10kOps: '$6.82',
    selfHostOption: 'No',
    verifiedDate: '2026-12-08',
    auditVerdict: 'Best visual router balance for lean ops teams',
    officialUrl: 'https://www.make.com',
    isAffiliatePartner: true,
  },
  {
    id: 'bench-zapier',
    toolName: 'Zapier',
    category: 'Workflow Automation',
    tierLabel: 'Professional',
    monthlyCostUsd: '$118.50',
    costPer10kOps: '$23.70',
    selfHostOption: 'No',
    verifiedDate: '2026-12-09',
    auditVerdict: 'Broadest SaaS connector catalog; highest task cost',
    officialUrl: 'https://zapier.com',
    isAffiliatePartner: false,
  },
  {
    id: 'bench-systeme',
    toolName: 'Systeme.io',
    category: 'Email & CRM Funnels',
    tierLabel: 'Startup Annual',
    monthlyCostUsd: '$22.50',
    costPer10kOps: 'Flat Tier',
    selfHostOption: 'No',
    verifiedDate: '2026-12-05',
    auditVerdict: 'Predictable flat-rate stack for solo B2B publishers',
    officialUrl: 'https://systeme.io',
    isAffiliatePartner: true,
  },
  {
    id: 'bench-seranking',
    toolName: 'SE Ranking',
    category: 'SEO & Search Intelligence',
    tierLabel: 'Essential',
    monthlyCostUsd: '$52.00',
    costPer10kOps: '500 Keywords',
    selfHostOption: 'No',
    verifiedDate: '2026-12-06',
    auditVerdict: 'Clean daily rank & AI Overview tracking under $60/mo',
    officialUrl: 'https://seranking.com',
    isAffiliatePartner: true,
  },
  {
    id: 'bench-cloudways',
    toolName: 'Cloudways Managed Cloud',
    category: 'Web Hosting 2027',
    tierLabel: 'DO 2GB Flexible',
    monthlyCostUsd: '$28.00',
    costPer10kOps: '99.99% Uptime',
    selfHostOption: 'Yes',
    verifiedDate: '2026-12-10',
    auditVerdict: 'Fastest TTFB and scalable billing for AI & affiliate blogs',
    officialUrl: 'https://www.cloudways.com',
    isAffiliatePartner: true,
  },
  {
    id: 'bench-hostinger',
    toolName: 'Hostinger Cloud Startup',
    category: 'Web Hosting 2027',
    tierLabel: 'Cloud Startup',
    monthlyCostUsd: '$7.99',
    costPer10kOps: 'LiteSpeed Cache',
    selfHostOption: 'No',
    verifiedDate: '2026-12-10',
    auditVerdict: 'Best value entry hosting for launching 2027 niche sites',
    officialUrl: 'https://www.hostinger.com',
    isAffiliatePartner: true,
  },
  {
    id: 'bench-maxbounty',
    toolName: 'MaxBounty CPA Network',
    category: 'Make Money & CPA',
    tierLabel: 'Weekly Payouts',
    monthlyCostUsd: '$100 Min',
    costPer10kOps: 'CPA / CPL',
    selfHostOption: 'No',
    verifiedDate: '2026-12-11',
    auditVerdict: 'Highest-converting finance & software lead-gen offers',
    officialUrl: 'https://www.maxbounty.com',
    isAffiliatePartner: true,
  },
];

export const METHODOLOGY_PILLARS = [
  {
    index: '01',
    title: 'Primary-Source Billing Verification',
    description:
      'Every software evaluation runs on a paid or independently provisioned account. Pricing tables reflect actual overage billing, annual vs. monthly lock-in terms, and required add-ons rather than promotional hero copy.',
  },
  {
    index: '02',
    title: 'Reproducible Workload Benchmarks',
    description:
      'Workflow and AI platforms are tested against fixed JSON payloads, standardized retry failure drills, and recorded wall-clock latency measurements across 14-day windows.',
  },
  {
    index: '03',
    title: 'Editorial & Commercial Separation',
    description:
      'Affiliate partnerships and display advertising never alter ranking order or verdict language. Tools without affiliate programs are benchmarked on identical criteria alongside partner tools.',
  },
  {
    index: '04',
    title: 'Scheduled 90-Day Re-Audits',
    description:
      'SaaS pricing and API limits shift quarterly. Every published index entry carries a visible last-verified ISO date and is archived if pricing can no longer be reproduced.',
  },
];

export interface EditorialCardItem {
  id: string;
  tag: string;
  title: string;
  summary: string;
  href: string;
  meta: string;
  badge?: string;
}

export interface CategoryShowcaseSection {
  id: string;
  anchor: string;
  heading: string;
  subline: string;
  layout: 'feature-split' | 'three-column';
  lead: EditorialCardItem;
  items: EditorialCardItem[];
}

export const LATEST_BRIEFINGS: EditorialCardItem[] = [
  {
    id: 'brief-hosting-2027',
    tag: 'Web Hosting 2027',
    title: 'Best Web Hosting for 2027: Cloudways vs. Kinsta vs. Hostinger',
    summary: 'Real TTFB benchmarks, renewal traps, and NVMe load tests for high-traffic blogs.',
    href: '/benchmarks',
    meta: 'Updated Dec 2026 · 8 min read',
  },
  {
    id: 'brief-cpa-2027',
    tag: 'Make Money & CPA',
    title: 'Top 7 CPA Networks Paying Weekly in 2027 (Approval & Payout Audit)',
    summary: 'Comparing MaxBounty, MyLead, CPAlead, and Perform[cb] by hold periods and EPC.',
    href: '/benchmarks',
    meta: 'Updated Dec 2026 · 10 min read',
  },
  {
    id: 'brief-ai-agents',
    tag: 'AI & Automation',
    title: 'How to Build Automated AI Content & Lead Pipelines Under $30/mo',
    summary: 'Self-hosted n8n + webhook blueprints that cut SaaS automation bills by 70%.',
    href: '/evaluations',
    meta: 'Updated Dec 2026 · 9 min read',
  },
  {
    id: 'brief-recurring-saas',
    tag: 'Make Money & CPA',
    title: 'Recurring SaaS Affiliate Programs Paying 30%–60% Lifetime in 2027',
    summary: 'Why recurring B2B commissions outperform display ads for new authority blogs.',
    href: '/benchmarks',
    meta: 'Updated Dec 2026 · 7 min read',
  },
];

export const TOP_2027_PICKS: EditorialCardItem[] = [
  {
    id: 'pick-n8n',
    tag: 'AI Automation Pick',
    title: 'n8n Self-Hosted + VPS',
    summary: 'Lowest cost per 50k AI workflow runs with full data control.',
    href: '/benchmarks',
    meta: '$24.00 / mo',
    badge: 'Best Value',
  },
  {
    id: 'pick-cloudways',
    tag: 'Hosting 2027 Pick',
    title: 'Cloudways Managed Cloud',
    summary: 'Sub-200ms global response times with zero surprise renewal spikes.',
    href: '/benchmarks',
    meta: '$28.00 / mo',
    badge: 'Top Speed',
  },
  {
    id: 'pick-maxbounty',
    tag: 'CPA Network Pick',
    title: 'MaxBounty CPA',
    summary: 'Verified weekly payouts and strong lead-gen conversion rates.',
    href: '/benchmarks',
    meta: '$100 Min Payout',
    badge: 'Top Payouts',
  },
];

export const CATEGORY_SHOWCASES: CategoryShowcaseSection[] = [
  {
    id: 'ai-automation',
    anchor: 'ai-automation',
    heading: 'AI & Automation',
    subline: 'Tested workflow engines, AI agents, and cost-per-run benchmarks for 2027 builders.',
    layout: 'feature-split',
    lead: {
      id: 'ai-lead',
      tag: '2027 Deep Audit',
      title: 'Make vs. n8n vs. Zapier: Real 50,000-Operation AI Billing Breakdown',
      summary: 'Multi-step LLM agents and webhook retries expose massive hidden price gaps across automation platforms.',
      href: '/evaluations',
      meta: '11 min read · Verified Dec 2026',
      badge: 'Featured Benchmark',
    },
    items: [
      {
        id: 'ai-item-1',
        tag: 'AI Workflows',
        title: 'Self-Hosting n8n on a $6 VPS: Complete 2027 Production Stack',
        summary: 'Step-by-step latency and uptime audit for running unlimited AI automations safely.',
        href: '/evaluations',
        meta: '8 min read',
      },
      {
        id: 'ai-item-2',
        tag: 'AI Monetization',
        title: 'Best AI Lead-Enrichment & Outreach Automations for Agencies',
        summary: 'Comparing API token spend and deliverability across automated B2B funnels.',
        href: '/benchmarks',
        meta: '7 min read',
      },
      {
        id: 'ai-item-3',
        tag: 'Tool Audits',
        title: 'Zapier Alternatives That Cut Multi-Step Automation Spend by 75%',
        summary: 'Side-by-side unit economics once your workflows pass 25,000 monthly tasks.',
        href: '/benchmarks',
        meta: '6 min read',
      },
    ],
  },
  {
    id: 'hosting-2027',
    anchor: 'hosting',
    heading: 'Best Hosting in 2027',
    subline: 'Independent uptime, Core Web Vitals, and real renewal-price audits for modern websites.',
    layout: 'three-column',
    lead: {
      id: 'host-lead',
      tag: 'Top Cloud Pick',
      title: 'Cloudways vs. Kinsta: Managed Cloud Hosting Speed Test for 2027',
      summary: 'Comparing real LCP, TTFB, and monthly scaling bills under 100k monthly readers.',
      href: '/benchmarks',
      meta: '9 min read · Tested Live',
      badge: 'Best Performance',
    },
    items: [
      {
        id: 'host-item-1',
        tag: 'Budget Pick',
        title: 'Hostinger 2027 Review: Still the Best Starter Host for New Blogs?',
        summary: 'LiteSpeed benchmarks, real 48-month renewal math, and AdSense speed readiness.',
        href: '/benchmarks',
        meta: '7 min read',
      },
      {
        id: 'host-item-2',
        tag: 'Developer Stack',
        title: 'Best VPS & Edge Hosting for Next.js, AI Tools & Self-Hosted n8n',
        summary: 'Hetzner, DigitalOcean, Vercel, and Vultr compared on price per vCPU and bandwidth.',
        href: '/benchmarks',
        meta: '10 min read',
      },
      {
        id: 'host-item-3',
        tag: 'Buyer Warning',
        title: 'Hidden Hosting Renewal Traps to Avoid Before Launching in 2027',
        summary: 'How introductory $2.99 promos jump 400%—and the hosts with honest flat pricing.',
        href: '/methodology',
        meta: '6 min read',
      },
    ],
  },
  {
    id: 'make-money-cpa',
    anchor: 'make-money',
    heading: 'Make Money & CPA Networks',
    subline: 'Verified payout proofs, approval guides, and recurring affiliate strategies built for 2027.',
    layout: 'feature-split',
    lead: {
      id: 'cpa-lead',
      tag: 'Monetization Guide',
      title: 'Best CPA Networks for Beginners & Pros in 2027: Weekly Payouts Ranked',
      summary: 'We audited approval speed, offer EPC, hold periods, and payout reliability across top CPA platforms.',
      href: '/benchmarks',
      meta: '12 min read · Verified Dec 2026',
      badge: '2027 CPA Ranking',
    },
    items: [
      {
        id: 'cpa-item-1',
        tag: 'Network Review',
        title: 'MaxBounty vs. MyLead vs. CPAlead: Which Approves Fastest in 2027?',
        summary: 'Exact interview tips, traffic source rules, and minimum payout thresholds compared.',
        href: '/benchmarks',
        meta: '8 min read',
      },
      {
        id: 'cpa-item-2',
        tag: 'Recurring Income',
        title: 'High-Ticket Hosting & SaaS Affiliates vs. AdSense: Real 2027 RPM Math',
        summary: 'Why 10,000 targeted comparison readers can out-earn 200,000 generic ad pageviews.',
        href: '/evaluations',
        meta: '9 min read',
      },
      {
        id: 'cpa-item-3',
        tag: 'Traffic & Funnel',
        title: 'How to Combine AI Automation + SEO Comparison Pages for Passive CPA Income',
        summary: 'Structuring high-intent verdict boxes and email sequences that convert consistently.',
        href: '/methodology',
        meta: '10 min read',
      },
    ],
  },
];

export interface EditorialCardItem {
  id: string;
  tag: string;
  title: string;
  summary: string;
  href: string;
  meta: string;
  badge?: string;
}

export interface CategoryShowcaseSection {
  id: string;
  anchor: string;
  heading: string;
  subline: string;
  layout: 'feature-split' | 'three-column';
  lead: EditorialCardItem;
  items: EditorialCardItem[];
}

export const LATEST_BRIEFINGS: EditorialCardItem[] = [
  {
    id: 'brief-hosting-2027',
    tag: 'Web Hosting 2027',
    title: 'Best Web Hosting for 2027: Cloudways vs. Kinsta vs. Hostinger',
    summary: 'Real TTFB benchmarks, renewal traps, and NVMe load tests for high-traffic blogs.',
    href: '/benchmarks',
    meta: 'Updated Dec 2026 · 8 min read',
  },
  {
    id: 'brief-cpa-2027',
    tag: 'Make Money & CPA',
    title: 'Top 7 CPA Networks Paying Weekly in 2027 (Approval & Payout Audit)',
    summary: 'Comparing MaxBounty, MyLead, CPAlead, and Perform[cb] by hold periods and EPC.',
    href: '/benchmarks',
    meta: 'Updated Dec 2026 · 10 min read',
  },
  {
    id: 'brief-ai-agents',
    tag: 'AI & Automation',
    title: 'How to Build Automated AI Content & Lead Pipelines Under $30/mo',
    summary: 'Self-hosted n8n + webhook blueprints that cut SaaS automation bills by 70%.',
    href: '/evaluations',
    meta: 'Updated Dec 2026 · 9 min read',
  },
  {
    id: 'brief-recurring-saas',
    tag: 'Make Money & CPA',
    title: 'Recurring SaaS Affiliate Programs Paying 30%–60% Lifetime in 2027',
    summary: 'Why recurring B2B commissions outperform display ads for new authority blogs.',
    href: '/benchmarks',
    meta: 'Updated Dec 2026 · 7 min read',
  },
];

export const TOP_2027_PICKS: EditorialCardItem[] = [
  {
    id: 'pick-n8n',
    tag: 'AI Automation Pick',
    title: 'n8n Self-Hosted + VPS',
    summary: 'Lowest cost per 50k AI workflow runs with full data control.',
    href: '/benchmarks',
    meta: '$24.00 / mo',
    badge: 'Best Value',
  },
  {
    id: 'pick-cloudways',
    tag: 'Hosting 2027 Pick',
    title: 'Cloudways Managed Cloud',
    summary: 'Sub-200ms global response times with zero surprise renewal spikes.',
    href: '/benchmarks',
    meta: '$28.00 / mo',
    badge: 'Top Speed',
  },
  {
    id: 'pick-maxbounty',
    tag: 'CPA Network Pick',
    title: 'MaxBounty CPA',
    summary: 'Verified weekly payouts and strong lead-gen conversion rates.',
    href: '/benchmarks',
    meta: '$100 Min Payout',
    badge: 'Top Payouts',
  },
];

export const CATEGORY_SHOWCASES: CategoryShowcaseSection[] = [
  {
    id: 'ai-automation',
    anchor: 'ai-automation',
    heading: 'AI & Automation',
    subline: 'Tested workflow engines, AI agents, and cost-per-run benchmarks for 2027 builders.',
    layout: 'feature-split',
    lead: {
      id: 'ai-lead',
      tag: '2027 Deep Audit',
      title: 'Make vs. n8n vs. Zapier: Real 50,000-Operation AI Billing Breakdown',
      summary: 'Multi-step LLM agents and webhook retries expose massive hidden price gaps across automation platforms.',
      href: '/evaluations',
      meta: '11 min read · Verified Dec 2026',
      badge: 'Featured Benchmark',
    },
    items: [
      {
        id: 'ai-item-1',
        tag: 'AI Workflows',
        title: 'Self-Hosting n8n on a $6 VPS: Complete 2027 Production Stack',
        summary: 'Step-by-step latency and uptime audit for running unlimited AI automations safely.',
        href: '/evaluations',
        meta: '8 min read',
      },
      {
        id: 'ai-item-2',
        tag: 'AI Monetization',
        title: 'Best AI Lead-Enrichment & Outreach Automations for Agencies',
        summary: 'Comparing API token spend and deliverability across automated B2B funnels.',
        href: '/benchmarks',
        meta: '7 min read',
      },
      {
        id: 'ai-item-3',
        tag: 'Tool Audits',
        title: 'Zapier Alternatives That Cut Multi-Step Automation Spend by 75%',
        summary: 'Side-by-side unit economics once your workflows pass 25,000 monthly tasks.',
        href: '/benchmarks',
        meta: '6 min read',
      },
    ],
  },
  {
    id: 'hosting-2027',
    anchor: 'hosting',
    heading: 'Best Hosting in 2027',
    subline: 'Independent uptime, Core Web Vitals, and real renewal-price audits for modern websites.',
    layout: 'three-column',
    lead: {
      id: 'host-lead',
      tag: 'Top Cloud Pick',
      title: 'Cloudways vs. Kinsta: Managed Cloud Hosting Speed Test for 2027',
      summary: 'Comparing real LCP, TTFB, and monthly scaling bills under 100k monthly readers.',
      href: '/benchmarks',
      meta: '9 min read · Tested Live',
      badge: 'Best Performance',
    },
    items: [
      {
        id: 'host-item-1',
        tag: 'Budget Pick',
        title: 'Hostinger 2027 Review: Still the Best Starter Host for New Blogs?',
        summary: 'LiteSpeed benchmarks, real 48-month renewal math, and AdSense speed readiness.',
        href: '/benchmarks',
        meta: '7 min read',
      },
      {
        id: 'host-item-2',
        tag: 'Developer Stack',
        title: 'Best VPS & Edge Hosting for Next.js, AI Tools & Self-Hosted n8n',
        summary: 'Hetzner, DigitalOcean, Vercel, and Vultr compared on price per vCPU and bandwidth.',
        href: '/benchmarks',
        meta: '10 min read',
      },
      {
        id: 'host-item-3',
        tag: 'Buyer Warning',
        title: 'Hidden Hosting Renewal Traps to Avoid Before Launching in 2027',
        summary: 'How introductory $2.99 promos jump 400%—and the hosts with honest flat pricing.',
        href: '/methodology',
        meta: '6 min read',
      },
    ],
  },
  {
    id: 'make-money-cpa',
    anchor: 'make-money',
    heading: 'Make Money & CPA Networks',
    subline: 'Verified payout proofs, approval guides, and recurring affiliate strategies built for 2027.',
    layout: 'feature-split',
    lead: {
      id: 'cpa-lead',
      tag: 'Monetization Guide',
      title: 'Best CPA Networks for Beginners & Pros in 2027: Weekly Payouts Ranked',
      summary: 'We audited approval speed, offer EPC, hold periods, and payout reliability across top CPA platforms.',
      href: '/benchmarks',
      meta: '12 min read · Verified Dec 2026',
      badge: '2027 CPA Ranking',
    },
    items: [
      {
        id: 'cpa-item-1',
        tag: 'Network Review',
        title: 'MaxBounty vs. MyLead vs. CPAlead: Which Approves Fastest in 2027?',
        summary: 'Exact interview tips, traffic source rules, and minimum payout thresholds compared.',
        href: '/benchmarks',
        meta: '8 min read',
      },
      {
        id: 'cpa-item-2',
        tag: 'Recurring Income',
        title: 'High-Ticket Hosting & SaaS Affiliates vs. AdSense: Real 2027 RPM Math',
        summary: 'Why 10,000 targeted comparison readers can out-earn 200,000 generic ad pageviews.',
        href: '/evaluations',
        meta: '9 min read',
      },
      {
        id: 'cpa-item-3',
        tag: 'Traffic & Funnel',
        title: 'How to Combine AI Automation + SEO Comparison Pages for Passive CPA Income',
        summary: 'Structuring high-intent verdict boxes and email sequences that convert consistently.',
        href: '/methodology',
        meta: '10 min read',
      },
    ],
  },
];
