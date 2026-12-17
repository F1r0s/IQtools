export type PostCategory =
  | 'AI & Automation'
  | 'Best Hosting in 2027'
  | 'Make Money & CPA Networks'
  | 'Guides & How-Tos'
  | 'SaaS & Tech Reviews'
  | 'Digital Marketing & SEO'
  | 'Finance & Side Hustles'
  | 'News & Trends';
  | 'SaaS & Tech Reviews'
  | 'Digital Marketing & SEO'
  | 'Finance & Side Hustles'
  | 'News & Trends';

export interface ArticleFaqItem {
  question: string;
  answer: string;
}

export type PostStatus = 'published' | 'draft' | 'scheduled' | 'trash';

export interface ArticleRevision {
  savedAt: string;
  title: string;
  excerpt: string;
  content: string;
  verdict?: string;
}

export interface ArticleOfferCard {
  name: string;
  badge: string;
  highlight: string;
  priceOrPayout: string;
  ctaLabel: string;
  ctaUrl: string;
}

export interface EditorialPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  verdict?: string;
  keyTakeaways?: string[];
  offerCards?: ArticleOfferCard[];
  pros?: string[];
  cons?: string[];
  ctaLabel?: string;
  ctaUrl?: string;
  faqs?: ArticleFaqItem[];
  seoTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  category: PostCategory;
  tag: string;
  author: string;
  date: string;
  readTime: string;
  href: string;
  imageUrl: string;
  badge?: string;
  icon?: string;
  iconColor?: string;
  titleColor?: string;
  excerptColor?: string;
  authorColor?: string;
  titleSize?: 'sm' | 'md' | 'lg' | 'xl';
  excerptSize?: 'sm' | 'md' | 'lg' | 'xl';
  scheduledDate?: string;
  revisions?: ArticleRevision[];
  featured?: boolean;
  trending?: boolean;
  status: PostStatus;
}

export const LOCAL_POSTS_STORAGE_KEY = 'iqtools_posts_v1';

export const POST_CATEGORIES: PostCategory[] = [
  'AI & Automation',
  'Best Hosting in 2027',
  'Make Money & CPA Networks',
  'SaaS & Tech Reviews',
  'Digital Marketing & SEO',
  'Finance & Side Hustles',
  'Guides & How-Tos',
  'News & Trends',
];
  'SaaS & Tech Reviews',
  'Digital Marketing & SEO',
  'Finance & Side Hustles',
  'Guides & How-Tos',
  'News & Trends',
];

export function slugifyTitle(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 72);
  return cleaned || `article-${Math.random().toString(36).slice(2, 7)}`;
}

export interface CategoryHubMeta {
  slug: string;
  category: PostCategory;
  title: string;
  description: string;
  icon: string;
}

export const CATEGORY_HUBS: CategoryHubMeta[] = [
  {
    slug: 'ai-automation',
    category: 'AI & Automation',
    title: 'AI & Workflow Automation Guides (2027)',
    description:
      'Independent 2027 pricing audits, self-hosted n8n blueprints, and Make vs. Zapier workflow benchmarks for AI builders.',
    icon: 'smart_toy',
  },
  {
    slug: 'best-hosting-2027',
    category: 'Best Hosting in 2027',
    title: 'Best Web Hosting in 2027 — Speed & Renewal Audits',
    description:
      'Real global TTFB measurements, Core Web Vitals load tests, and honest renewal math across Cloudways, Hostinger, Kinsta, and VPS hosts.',
    icon: 'dns',
  },
  {
    slug: 'make-money-cpa',
    category: 'Make Money & CPA Networks',
    title: 'Make Money Online & Best CPA Networks (2027)',
    description:
      'Verified weekly CPA payout audits, OGAds & MaxBounty approval guides, and recurring SaaS affiliate monetization playbooks.',
    icon: 'payments',
  },
  {
      slug: 'saas-reviews',
      category: 'SaaS & Tech Reviews',
      title: 'SaaS & Tech Reviews',
      description:
        'Hands-on software reviews, pricing breakdowns, and head-to-head tool comparisons.',
      icon: 'reviews',
    },
    {
      slug: 'digital-marketing',
      category: 'Digital Marketing & SEO',
      title: 'Digital Marketing & SEO',
      description:
        'Organic traffic strategies, Google search optimization, and conversion funnels.',
      icon: 'campaign',
    },
    {
      slug: 'finance-side-hustles',
      category: 'Finance & Side Hustles',
      title: 'Finance & Side Hustles',
      description:
        'Practical online income models, fintech tools, and creator monetization guides.',
      icon: 'account_balance_wallet',
    },
    {
      slug: 'guides',
      {
          slug: 'saas-reviews',
          category: 'SaaS & Tech Reviews',
          title: 'SaaS & Tech Reviews',
          description:
            'Hands-on software reviews, pricing breakdowns, and head-to-head tool comparisons.',
          icon: 'reviews',
        },
        {
          slug: 'digital-marketing',
          category: 'Digital Marketing & SEO',
          title: 'Digital Marketing & SEO',
          description:
            'Organic traffic strategies, Google search optimization, and conversion funnels.',
          icon: 'campaign',
        },
        {
          slug: 'finance-side-hustles',
          category: 'Finance & Side Hustles',
          title: 'Finance & Side Hustles',
          description:
            'Practical online income models, fintech tools, and creator monetization guides.',
          icon: 'account_balance_wallet',
        },
        {
          slug: 'guides',
          category: 'Guides & How-Tos',
          title: 'SEO, GEO & Publisher Growth Guides',
          description:
            'Actionable playbooks for ranking comparison content in Google Search and AI Overviews while maximizing affiliate and AdSense RPM.',
          icon: 'auto_awesome',
        },
        {
          slug: 'news-trends',
          category: 'News & Trends',
          title: 'Tech, AI & Industry News',
          description:
            'Fast-moving updates across AI tools, cloud infrastructure, and affiliate networks.',
          icon: 'newspaper',
        },
      ];

      export function getCategoryHubBySlug(slug: string): CategoryHubMeta | undefined {
        return CATEGORY_HUBS.find((item) => item.slug === slug);
      }

      export function getCategoryHref(category: string): string {
        const lower = category.toLowerCase();
        if (lower.includes('ai') || lower.includes('automation')) {
          return '/category/ai-automation';
        }
        if (lower.includes('host')) {
          return '/category/best-hosting-2027';
        }
        if (lower.includes('money') || lower.includes('cpa')) {
          return '/category/make-money-cpa';
        }
        if (lower.includes('saas') || lower.includes('review')) {
          return '/category/saas-reviews';
        }
        if (lower.includes('marketing') || lower.includes('seo')) {
          return '/category/digital-marketing';
        }
        if (lower.includes('finance') || lower.includes('hustle')) {
          return '/category/finance-side-hustles';
        }
        if (lower.includes('news') || lower.includes('trend')) {
          return '/category/news-trends';
        }
        if (lower.includes('guide') || lower.includes('how')) {
          return '/category/guides';
        }
        return '/category/ai-automation';
      }
      return '/category/saas-reviews';
    }
    if (lower.includes('marketing') || lower.includes('seo')) {
      return '/category/digital-marketing';
    }
    if (lower.includes('finance') || lower.includes('hustle')) {
      return '/category/finance-side-hustles';
    }
    if (lower.includes('news') || lower.includes('trend')) {
      return '/category/news-trends';
    }
    if (lower.includes('guide') || lower.includes('how')) {
      return '/category/guides';
    }
    return '/category/ai-automation';
  }

export function getArticleHref(
  post: Pick<EditorialPost, 'id' | 'slug'>
): string {
  const slug = post.slug?.trim() || post.id;
  const isStaticallyBuilt = DEFAULT_EDITORIAL_POSTS.some(
    (p) => p.slug === slug
  );
  if (isStaticallyBuilt) {
    return `/blog/${encodeURIComponent(slug)}`;
  }
  return `/article?slug=${encodeURIComponent(slug)}`;
}

export function buildDefaultArticleContent(
  title: string,
  excerpt: string,
  category: PostCategory
): string {
  if (category === 'AI & Automation') {
    return [
      `## Executive Summary`,
      excerpt ||
        `${title} breaks down real 2027 unit economics, webhook reliability, and multi-step LLM execution latency from paid production runs.`,
      `## Why 2027 AI Workflows Break Legacy Pricing`,
      `Most automation platforms originally priced around simple two-step triggers. Once you chain webhook ingestion, structured JSON validation, conditional retries, and LLM enrichment, monthly operation counts multiply fast.`,
      `- Track cost per 10,000 workflow runs instead of headline starter tiers.`,
      `- Separate deterministic routing steps from expensive LLM API calls.`,
      `- Always test webhook retry queues under peak load before migrating client work.`,
      `## Production Setup & Recommendations`,
      `For lean builders and agencies scaling past 25,000 monthly tasks, self-hosted n8n on a $6–$12 VPS or Make Pro offers dramatically stronger margins than per-task legacy automation stacks.`,
    ].join('\n\n');
  }

  if (category === 'Best Hosting in 2027') {
    return [
      `## 2027 Speed & Uptime Overview`,
      excerpt ||
        `${title} compares real global TTFB, Core Web Vitals (LCP under 2.5s), and transparent renewal pricing across modern hosting providers.`,
      `## What Actually Matters for 2027 Rankings & AdSense`,
      `Fast server response times directly protect mobile Core Web Vitals, crawl budget, and display ad viewability. Avoid promotional introductory pricing that jumps 300%–400% at renewal.`,
      `- Verify real NVMe storage and edge caching (Cloudflare or LiteSpeed).`,
      `- Compare 36-month total cost of ownership, not month-one coupon prices.`,
      `- Confirm free automated backups and instant staging environments.`,
      `## Final Hosting Pick`,
      `Choose Hostinger for budget-friendly starter sites, Cloudways for scalable agency and affiliate blogs, and Cloudflare/Vercel edge hosting for ultra-fast Next.js apps.`,
    ].join('\n\n');
  }

  if (category === 'Make Money & CPA Networks') {
    return [
      `## 2027 Payout & Approval Audit`,
      excerpt ||
        `${title} evaluates real approval speed, weekly payout reliability, hold periods, and offer EPC across leading CPA and affiliate networks.`,
      `## How to Get Approved Fast & Maximize EPC`,
      `Top CPA managers care about traffic quality and compliance far more than vanity followers. Having a clean editorial site with transparent disclosures dramatically increases approval odds.`,
      `- Start with focused high-intent review and comparison pages rather than broad generic posts.`,
      `- Track EPC (Earnings Per Click) by GEO and device every 7 days.`,
      `- Pair CPA offers with recurring SaaS & hosting affiliate programs for compounding monthly income.`,
      `## Scaling Safely in 2027`,
      `Diversify across at least two verified CPA networks plus direct recurring SaaS partners (PartnerStack / Impact) so one offer pause never interrupts cashflow.`,
    ].join('\n\n');
  }

  return [
    `## Key Takeaways for 2027`,
    excerpt ||
      `${title} outlines a practical, verified playbook built for publishers, builders, and independent operators in 2027.`,
    `## Step-by-Step Implementation`,
    `- Start with an answer-first verdict box and clean comparison tables.`,
    `- Keep mobile Core Web Vitals fast with clean typography and optimized images.`,
    `- Build an owned email list alongside organic SEO and AI search visibility.`,
  ].join('\n\n');
}

export const DEFAULT_EDITORIAL_POSTS: EditorialPost[] = [
  {
    id: 'post-workflow-2027',
    slug: 'workflow-orchestration-2027-make-vs-n8n-vs-zapier',
    title:
      'Workflow Orchestration in 2027: Make vs. n8n vs. Zapier at 50,000 Monthly Operations',
    excerpt:
      'When multi-step AI agents introduce JSON retries and webhook fan-out, real monthly spend diverges by up to 4.8x across top platforms.',
    verdict:
      'Self-hosted n8n delivers the lowest effective spend ($24/mo at 50k runs), Make Pro is the fastest visual choice for non-developers ($34.12/mo), while Zapier remains best only when niche SaaS connectors outweigh its $118.50/mo bill.',
    pros: [
      'n8n bills per workflow execution rather than per individual action node',
      'Make visual routers simplify branching AI fallback flows in minutes',
      '14-day live billing audit with zero vendor sandbox credits',
    ],
    cons: [
      'Self-hosted n8n requires basic Docker & Postgres maintenance',
      'Zapier multi-step task counts escalate quickly on iterative LLM loops',
    ],
    keyTakeaways: [
      'Self-hosted n8n averages $24/mo at 50,000 workflow runs — up to 4.8x cheaper than per-task billing.',
      'Make Pro ($34.12/mo) gives non-developers the fastest visual router and webhook retry setup.',
      'Separate deterministic JSON filters from LLM nodes to cut token and operation bills immediately.',
    ],
    offerCards: [
      {
        name: 'n8n Self-Host / Cloud',
        badge: 'BEST VALUE 2027',
        highlight: 'Lowest cost per 50k multi-step AI runs',
        priceOrPayout: '$24 / mo',
        ctaLabel: 'Try n8n',
        ctaUrl: 'https://n8n.io',
      },
      {
        name: 'Make (Pro Plan)',
        badge: 'FASTEST SETUP',
        highlight: 'Visual branching without managing a VPS',
        priceOrPayout: '$34.12 / mo',
        ctaLabel: 'Try Make Free',
        ctaUrl: 'https://www.make.com',
      },
    ],
    ctaLabel: 'Read Full 2027 Evaluation',
    ctaUrl: '/evaluations',
    faqs: [
      {
        question: 'Which automation tool is cheapest for AI agents in 2027?',
        answer:
          'Self-hosted n8n on a managed VPS consistently delivers the lowest unit cost once your multi-step AI workflows exceed 20,000 monthly operations.',
      },
      {
        question: 'Is Make easier than n8n for beginners?',
        answer:
          'Yes. Make requires zero server setup and offers intuitive visual error handlers, making it ideal for solo marketers and lean ops teams.',
      },
    ],
    content: buildDefaultArticleContent(
      'Workflow Orchestration in 2027: Make vs. n8n vs. Zapier at 50,000 Monthly Operations',
      'When multi-step AI agents introduce JSON retries and webhook fan-out, real monthly spend diverges by up to 4.8x across top platforms.',
      'AI & Automation'
    ),
    category: 'AI & Automation',
    tag: 'AI AUTOMATION',
    author: 'Salim Conte',
    date: 'December 12, 2026',
    readTime: '11 min read',
    href: '/article?slug=workflow-orchestration-2027-make-vs-n8n-vs-zapier',
    imageUrl: 'https://picsum.photos/seed/iqtools-ai-workflow-2027/960/560',
    badge: '2027 Lead Audit',
    featured: true,
    trending: true,
    status: 'published',
  },
  {
    id: 'post-hosting-cloudways-kinsta',
    slug: 'best-web-hosting-2027-cloudways-vs-kinsta-vs-hostinger',
    title:
      'Best Web Hosting in 2027: Cloudways vs. Kinsta vs. Hostinger Speed & Renewal Audit',
    excerpt:
      'We measured real global TTFB, Core Web Vitals, and hidden 48-month renewal price jumps across 9 hosting providers.',
    verdict:
      'Cloudways wins for scalable affiliate & AI sites with transparent monthly cloud billing, Hostinger is unbeatable for low-cost launches under $8/mo, and Kinsta leads on hands-off enterprise speed.',
    pros: [
      'Sub-200ms global TTFB on Cloudways + Cloudflare Enterprise',
      'Transparent monthly billing with zero surprise renewal spikes on Cloudways',
      'Hostinger LiteSpeed caching passes Core Web Vitals out of the box',
    ],
    cons: [
      'Kinsta starts higher for brand-new low-traffic blogs',
      'Hostinger lowest pricing requires multi-year upfront commitment',
    ],
    keyTakeaways: [
      'Cloudways delivers sub-200ms TTFB with honest pay-as-you-go billing and zero renewal price shock.',
      'Hostinger Cloud Startup ($7.99/mo) is the best entry host for launching new AdSense & CPA sites.',
      'Avoid $2.99 shared promo plans that jump 400% after year one.',
    ],
    offerCards: [
      {
        name: 'Cloudways Managed Cloud',
        badge: 'TOP PERFORMANCE',
        highlight: 'Fastest global TTFB + zero renewal spikes',
        priceOrPayout: '$28 / mo',
        ctaLabel: 'Start Cloudways',
        ctaUrl: 'https://www.cloudways.com',
      },
      {
        name: 'Hostinger Cloud Startup',
        badge: 'BEST BUDGET 2027',
        highlight: 'LiteSpeed NVMe stack built for new blogs',
        priceOrPayout: '$7.99 / mo',
        ctaLabel: 'Claim Hostinger Deal',
        ctaUrl: 'https://www.hostinger.com',
      },
    ],
    ctaLabel: 'Read 2027 Testing Methodology',
    ctaUrl: '/methodology',
    faqs: [
      {
        question: 'What is the best hosting for a new blog in 2027?',
        answer:
          'Hostinger is ideal if you want fast LiteSpeed performance on a tight starter budget, while Cloudways or Vercel/Cloudflare Pages is best once traffic scales.',
      },
    ],
    content: buildDefaultArticleContent(
      'Best Web Hosting in 2027: Cloudways vs. Kinsta vs. Hostinger Speed & Renewal Audit',
      'We measured real global TTFB, Core Web Vitals, and hidden 48-month renewal price jumps across 9 hosting providers.',
      'Best Hosting in 2027'
    ),
    category: 'Best Hosting in 2027',
    tag: 'HOSTING 2027',
    author: 'Salim Conte',
    date: 'December 11, 2026',
    readTime: '9 min read',
    href: '/article?slug=best-web-hosting-2027-cloudways-vs-kinsta-vs-hostinger',
    imageUrl: 'https://picsum.photos/seed/iqtools-hosting-speed-2027/800/500',
    badge: 'Top Pick',
    featured: true,
    trending: true,
    status: 'published',
  },
  {
    id: 'post-cpa-weekly-2027',
    slug: 'top-7-cpa-networks-paying-weekly-2027',
    title:
      'Top 7 CPA Networks Paying Weekly in 2027 (Approval Speed, Hold Periods & EPC)',
    excerpt:
      'MaxBounty, MyLead, CPAlead, and Perform[cb] audited on real approval difficulty, payout thresholds, and offer conversion rates.',
    verdict:
      'MaxBounty remains the gold standard for high-EPC finance and SaaS lead-gen offers with weekly payouts, while OGAds, MyLead, and CPAlead offer the fastest approvals for new 2027 publishers.',
    pros: [
      'Verified weekly payout schedules after initial compliance check',
      'Dedicated affiliate managers who share top-converting GEOs',
      'Beginner-friendly networks available with low $50–$100 payout minimums',
    ],
    cons: [
      'Tier-1 networks require a quick phone or chat screening call',
      'Strict traffic compliance rules—never send unapproved incentivized clicks',
    ],
    keyTakeaways: [
      'MaxBounty leads for high-EPC finance & software CPA campaigns with weekly payouts ($100 min).',
      'OGAds, MyLead, and CPAlead offer the fastest approvals for new 2027 publishers.',
      'Pair weekly CPA offers with recurring SaaS & hosting commissions for stable compounding income.',
    ],
    offerCards: [
      {
        name: 'MaxBounty CPA',
        badge: 'HIGHEST EPC',
        highlight: 'Top finance, SaaS & lead-gen offers',
        priceOrPayout: 'Weekly ($100 Min)',
        ctaLabel: 'Visit MaxBounty',
        ctaUrl: 'https://www.maxbounty.com',
      },
      {
        name: 'OGAds Network',
        badge: 'BEGINNER FRIENDLY',
        highlight: 'Leading content locking & mobile CPA',
        priceOrPayout: 'Net-7 / Weekly',
        ctaLabel: 'Visit OGAds',
        ctaUrl: 'https://ogads.com',
      },
    ],
    ctaLabel: 'Read Full 2027 Guide',
    ctaUrl: '/evaluations',
    faqs: [
      {
        question: 'Which CPA network approves beginners fastest in 2027?',
        answer:
          'OGAds, MyLead, and CPAlead are among the most accessible networks for new affiliates, provided you clearly explain your traffic strategy and landing page.',
      },
      {
        question: 'How much traffic do I need to make money with CPA?',
        answer:
          'Focused commercial traffic converts much faster than general traffic—even 300 to 500 targeted daily clicks on high-intent comparison pages can generate consistent daily payouts.',
      },
    ],
    content: buildDefaultArticleContent(
      'Top 7 CPA Networks Paying Weekly in 2027 (Approval Speed, Hold Periods & EPC)',
      'MaxBounty, MyLead, CPAlead, and Perform[cb] audited on real approval difficulty, payout thresholds, and offer conversion rates.',
      'Make Money & CPA Networks'
    ),
    category: 'Make Money & CPA Networks',
    tag: 'CPA NETWORKS',
    author: 'Salim Conte',
    date: 'December 11, 2026',
    readTime: '10 min read',
    href: '/article?slug=top-7-cpa-networks-paying-weekly-2027',
    imageUrl: 'https://picsum.photos/seed/iqtools-cpa-payouts-2027/800/500',
    badge: 'Verified Payouts',
    featured: true,
    trending: true,
    status: 'published',
  },
  {
    id: 'post-selfhost-n8n-vps',
    slug: 'self-hosting-n8n-on-6-dollar-vps-2027',
    title: 'Self-Hosting n8n on a $6 VPS: Complete 2027 Production Stack',
    excerpt:
      'Step-by-step Docker, Postgres, and webhook uptime blueprint for running unlimited AI automations safely under $25/mo.',
    content: buildDefaultArticleContent(
      'Self-Hosting n8n on a $6 VPS: Complete 2027 Production Stack',
      'Step-by-step Docker, Postgres, and webhook uptime blueprint for running unlimited AI automations safely under $25/mo.',
      'AI & Automation'
    ),
    category: 'AI & Automation',
    tag: 'SELF-HOSTING',
    author: 'Salim Conte',
    date: 'December 10, 2026',
    readTime: '8 min read',
    href: '/article?slug=self-hosting-n8n-on-6-dollar-vps-2027',
    imageUrl: 'https://picsum.photos/seed/iqtools-n8n-vps/800/500',
    trending: true,
    status: 'published',
  },
  {
    id: 'post-recurring-saas-affiliates',
    slug: 'recurring-saas-affiliate-programs-2027',
    title:
      'Recurring SaaS Affiliate Programs Paying 30%–60% Lifetime Commissions in 2027',
    excerpt:
      'Why B2B recurring commissions on PartnerStack, Impact, and Systeme.io outperform display ads on new authority blogs.',
    content: buildDefaultArticleContent(
      'Recurring SaaS Affiliate Programs Paying 30%–60% Lifetime Commissions in 2027',
      'Why B2B recurring commissions on PartnerStack, Impact, and Systeme.io outperform display ads on new authority blogs.',
      'Make Money & CPA Networks'
    ),
    category: 'Make Money & CPA Networks',
    tag: 'RECURRING INCOME',
    author: 'Salim Conte',
    date: 'December 10, 2026',
    readTime: '8 min read',
    href: '/article?slug=recurring-saas-affiliate-programs-2027',
    imageUrl: 'https://picsum.photos/seed/iqtools-recurring-saas/800/500',
    trending: true,
    status: 'published',
  },
  {
    id: 'post-ai-lead-enrichment',
    slug: 'best-ai-lead-enrichment-outreach-automations',
    title: 'Best AI Lead-Enrichment & Outreach Automations for Lean Agencies',
    excerpt:
      'Comparing API token spend, CRM sync reliability, and email deliverability across automated 2027 B2B pipelines.',
    content: buildDefaultArticleContent(
      'Best AI Lead-Enrichment & Outreach Automations for Lean Agencies',
      'Comparing API token spend, CRM sync reliability, and email deliverability across automated 2027 B2B pipelines.',
      'AI & Automation'
    ),
    category: 'AI & Automation',
    tag: 'AI AGENTS',
    author: 'Salim Conte',
    date: 'December 9, 2026',
    readTime: '7 min read',
    href: '/article?slug=best-ai-lead-enrichment-outreach-automations',
    imageUrl: 'https://picsum.photos/seed/iqtools-ai-agents/800/500',
    featured: true,
    status: 'published',
  },
  {
    id: 'post-zapier-alternatives',
    slug: '5-zapier-alternatives-cut-automation-spend',
    title: '5 Zapier Alternatives That Cut Multi-Step Automation Spend by 75%',
    excerpt:
      'Side-by-side unit economics once your automated workflows pass 25,000 monthly webhook tasks.',
    content: buildDefaultArticleContent(
      '5 Zapier Alternatives That Cut Multi-Step Automation Spend by 75%',
      'Side-by-side unit economics once your automated workflows pass 25,000 monthly webhook tasks.',
      'AI & Automation'
    ),
    category: 'AI & Automation',
    tag: 'TOOL AUDITS',
    author: 'Salim Conte',
    date: 'December 8, 2026',
    readTime: '6 min read',
    href: '/article?slug=5-zapier-alternatives-cut-automation-spend',
    imageUrl: 'https://picsum.photos/seed/iqtools-zapier-alt/800/500',
    status: 'published',
  },
  {
    id: 'post-ai-content-pipeline',
    slug: 'automated-ai-research-publishing-pipelines-2027',
    title: 'How to Build Automated AI Research & Publishing Pipelines Under $30/mo',
    excerpt:
      'Using structured schemas, verification checklists, and automated price monitoring without publishing thin AI slop.',
    content: buildDefaultArticleContent(
      'How to Build Automated AI Research & Publishing Pipelines Under $30/mo',
      'Using structured schemas, verification checklists, and automated price monitoring without publishing thin AI slop.',
      'AI & Automation'
    ),
    category: 'AI & Automation',
    tag: 'BLUEPRINT',
    author: 'Salim Conte',
    date: 'December 7, 2026',
    readTime: '9 min read',
    href: '/article?slug=automated-ai-research-publishing-pipelines-2027',
    imageUrl: 'https://picsum.photos/seed/iqtools-ai-pipeline/800/500',
    status: 'published',
  },
  {
    id: 'post-hostinger-2027-review',
    slug: 'hostinger-2027-review-starter-host',
    title: 'Hostinger 2027 Review: Still the Best Starter Host for New Blogs?',
    excerpt:
      'LiteSpeed caching benchmarks, real 48-month renewal math, and Core Web Vitals tests for AdSense readiness.',
    content: buildDefaultArticleContent(
      'Hostinger 2027 Review: Still the Best Starter Host for New Blogs?',
      'LiteSpeed caching benchmarks, real 48-month renewal math, and Core Web Vitals tests for AdSense readiness.',
      'Best Hosting in 2027'
    ),
    category: 'Best Hosting in 2027',
    tag: 'BUDGET HOSTING',
    author: 'Salim Conte',
    date: 'December 9, 2026',
    readTime: '7 min read',
    href: '/article?slug=hostinger-2027-review-starter-host',
    imageUrl: 'https://picsum.photos/seed/iqtools-hostinger-2027/800/500',
    status: 'published',
  },
  {
    id: 'post-vps-nextjs-edge',
    slug: 'best-vps-edge-hosting-nextjs-ai-tools-2027',
    title: 'Best VPS & Edge Hosting for Next.js, AI Tools & Self-Hosted n8n',
    excerpt:
      'Cloudflare, Vercel, Hetzner, and DigitalOcean benchmarked on edge TTFB, price per vCPU, and bandwidth.',
    content: buildDefaultArticleContent(
      'Best VPS & Edge Hosting for Next.js, AI Tools & Self-Hosted n8n',
      'Cloudflare, Vercel, Hetzner, and DigitalOcean benchmarked on edge TTFB, price per vCPU, and bandwidth.',
      'Best Hosting in 2027'
    ),
    category: 'Best Hosting in 2027',
    tag: 'CLOUD & VPS',
    author: 'Salim Conte',
    date: 'December 8, 2026',
    readTime: '10 min read',
    href: '/article?slug=best-vps-edge-hosting-nextjs-ai-tools-2027',
    imageUrl: 'https://picsum.photos/seed/iqtools-vps-edge/800/500',
    featured: true,
    status: 'published',
  },
  {
    id: 'post-hosting-renewal-traps',
    slug: 'hidden-hosting-renewal-traps-2027',
    title: 'Hidden Hosting Renewal Traps to Avoid Before Launching Your Site in 2027',
    excerpt:
      'How $2.99 introductory promos jump 400% on renewal—and the transparent cloud hosts with honest flat billing.',
    content: buildDefaultArticleContent(
      'Hidden Hosting Renewal Traps to Avoid Before Launching Your Site in 2027',
      'How $2.99 introductory promos jump 400% on renewal—and the transparent cloud hosts with honest flat billing.',
      'Best Hosting in 2027'
    ),
    category: 'Best Hosting in 2027',
    tag: 'BUYER GUIDE',
    author: 'Salim Conte',
    date: 'December 7, 2026',
    readTime: '6 min read',
    href: '/article?slug=hidden-hosting-renewal-traps-2027',
    imageUrl: 'https://picsum.photos/seed/iqtools-hosting-traps/800/500',
    status: 'published',
  },
  {
    id: 'post-kinsta-wpengine',
    slug: 'kinsta-vs-wp-engine-2027-managed-hosting',
    title: 'Kinsta vs. WP Engine in 2027: Managed Performance & Affiliate Payouts',
    excerpt:
      'Stress-testing 100k monthly readers on managed enterprise stacks with 60-day to 180-day cookie tracking.',
    content: buildDefaultArticleContent(
      'Kinsta vs. WP Engine in 2027: Managed Performance & Affiliate Payouts',
      'Stress-testing 100k monthly readers on managed enterprise stacks with 60-day to 180-day cookie tracking.',
      'Best Hosting in 2027'
    ),
    category: 'Best Hosting in 2027',
    tag: 'MANAGED CLOUD',
    author: 'Salim Conte',
    date: 'December 6, 2026',
    readTime: '8 min read',
    href: '/article?slug=kinsta-vs-wp-engine-2027-managed-hosting',
    imageUrl: 'https://picsum.photos/seed/iqtools-kinsta-wpe/800/500',
    status: 'published',
  },
  {
    id: 'post-maxbounty-mylead-cpalead',
    slug: 'maxbounty-vs-mylead-vs-cpalead-approval-2027',
    title: 'MaxBounty vs. MyLead vs. CPAlead: Which Approves Fastest in 2027?',
    excerpt:
      'Exact manager interview tips, allowed traffic sources, and minimum withdrawal rules for new publishers.',
    content: buildDefaultArticleContent(
      'MaxBounty vs. MyLead vs. CPAlead: Which Approves Fastest in 2027?',
      'Exact manager interview tips, allowed traffic sources, and minimum withdrawal rules for new publishers.',
      'Make Money & CPA Networks'
    ),
    category: 'Make Money & CPA Networks',
    tag: 'CPA APPROVAL',
    author: 'Salim Conte',
    date: 'December 9, 2026',
    readTime: '8 min read',
    href: '/article?slug=maxbounty-vs-mylead-vs-cpalead-approval-2027',
    imageUrl: 'https://picsum.photos/seed/iqtools-cpa-approval/800/500',
    featured: true,
    status: 'published',
  },
  {
    id: 'post-affiliates-vs-adsense',
    slug: 'high-ticket-affiliates-vs-adsense-rpm-2027',
    title: 'High-Ticket Hosting & SaaS Affiliates vs. AdSense: Real 2027 RPM Math',
    excerpt:
      'Why 10,000 commercial comparison visitors routinely out-earn 200,000 generic informational ad pageviews.',
    content: buildDefaultArticleContent(
      'High-Ticket Hosting & SaaS Affiliates vs. AdSense: Real 2027 RPM Math',
      'Why 10,000 commercial comparison visitors routinely out-earn 200,000 generic informational ad pageviews.',
      'Make Money & CPA Networks'
    ),
    category: 'Make Money & CPA Networks',
    tag: 'MONETIZATION',
    author: 'Salim Conte',
    date: 'December 8, 2026',
    readTime: '9 min read',
    href: '/article?slug=high-ticket-affiliates-vs-adsense-rpm-2027',
    imageUrl: 'https://picsum.photos/seed/iqtools-rpm-math/800/500',
    status: 'published',
  },
  {
    id: 'post-geo-seo-2027',
    slug: 'comparison-pages-google-ai-overviews-cpa-2027',
    title: 'How to Structure Comparison Pages for Google AI Overviews & Passive CPA Clicks',
    excerpt:
      'Answer-first verdict boxes, HTML comparison tables, and email follow-up sequences that convert in 2027.',
    content: buildDefaultArticleContent(
      'How to Structure Comparison Pages for Google AI Overviews & Passive CPA Clicks',
      'Answer-first verdict boxes, HTML comparison tables, and email follow-up sequences that convert in 2027.',
      'Guides & How-Tos'
    ),
    category: 'Guides & How-Tos',
    tag: '2027 SEO & GEO',
    author: 'Salim Conte',
    date: 'December 6, 2026',
    readTime: '10 min read',
    href: '/article?slug=comparison-pages-google-ai-overviews-cpa-2027',
    imageUrl: 'https://picsum.photos/seed/iqtools-geo-seo/800/500',
    status: 'published',
  },
];

export function cloneDefaultPosts(): EditorialPost[] {
  return DEFAULT_EDITORIAL_POSTS.map((post) => ({
    ...post,
    keyTakeaways: post.keyTakeaways ? [...post.keyTakeaways] : undefined,
    offerCards: post.offerCards
      ? post.offerCards.map((c) => ({ ...c }))
      : undefined,
    pros: post.pros ? [...post.pros] : undefined,
    cons: post.cons ? [...post.cons] : undefined,
    faqs: post.faqs ? post.faqs.map((f) => ({ ...f })) : undefined,
    revisions: post.revisions ? post.revisions.map((r) => ({ ...r })) : undefined,
  }));
}

export function createEmptyPost(
  category: PostCategory = 'AI & Automation'
): EditorialPost {
  const id = `post-${Math.random().toString(36).slice(2, 8)}`;
  const title = 'New 2027 IQTools Guide Title';
  const slug = `${slugifyTitle(title)}-${id.slice(-4)}`;
  const tagMap: Record<PostCategory, string> = {
      'AI & Automation': 'AI AUTOMATION',
      'Best Hosting in 2027': 'HOSTING',
      'Make Money & CPA Networks': 'CPA NETWORKS',
      'Guides & How-Tos': 'GUIDE',
      'SaaS & Tech Reviews': 'SAAS REVIEW',
      'Digital Marketing & SEO': 'MARKETING & SEO',
      'Finance & Side Hustles': 'SIDE HUSTLES',
      'News & Trends': 'NEWS',
    };
    'SaaS & Tech Reviews': 'SAAS REVIEW',
    'Digital Marketing & SEO': 'MARKETING & SEO',
    'Finance & Side Hustles': 'SIDE HUSTLES',
    'News & Trends': 'NEWS',
  };

  const excerpt =
    'Write a crisp 1–2 sentence summary highlighting real pricing, speed benchmarks, or verified payout takeaways.';

  return {
    id,
    slug,
    title,
    excerpt,
    content: buildDefaultArticleContent(title, excerpt, category),
    verdict:
      'Add a 2-sentence direct answer here so readers and search engines immediately understand your 2027 recommendation.',
    pros: ['Verified 2027 pricing & real testing', 'Clear setup walkthrough'],
    cons: ['Requires consistent execution'],
    ctaLabel: 'Visit Official Partner',
    ctaUrl: '/evaluations',
    faqs: [
      {
        question: 'Is this updated for 2027?',
        answer:
          'Yes, all metrics, pricing tiers, and payout figures are verified for the 2027 edition of IQTools.',
      },
    ],
    category,
    tag: tagMap[category],
    author: 'Salim Conte',
    date: new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    readTime: '7 min read',
    href: `/article?slug=${slug}`,
    imageUrl: `https://picsum.photos/seed/${id}/800/500`,
    featured: false,
    trending: false,
    status: 'published',
  };
}

export function sanitizePosts(input: unknown): EditorialPost[] | null {
  if (!Array.isArray(input) || input.length === 0) return null;
  const validCategories = new Set<PostCategory>(POST_CATEGORIES);
  const defaultsById = new Map(DEFAULT_EDITORIAL_POSTS.map((p) => [p.id, p]));
  const cleaned: EditorialPost[] = [];
  const usedSlugs = new Set<string>();

  for (let i = 0; i < input.length; i++) {
    const raw = input[i] as Partial<EditorialPost> | null;
    if (!raw || typeof raw !== 'object') continue;

    const id =
      typeof raw.id === 'string' && raw.id.trim().length > 1
        ? raw.id.trim().slice(0, 60)
        : `post-${i + 1}`;
    const fallback = defaultsById.get(id);

    const title =
      typeof raw.title === 'string' && raw.title.trim().length > 0
        ? raw.title.trim().slice(0, 180)
        : fallback?.title || 'Untitled Post';

    const category = validCategories.has(raw.category as PostCategory)
      ? (raw.category as PostCategory)
      : fallback?.category || 'AI & Automation';

    const excerpt =
      typeof raw.excerpt === 'string'
        ? raw.excerpt.trim().slice(0, 320)
        : fallback?.excerpt || '';

    let slug =
      typeof raw.slug === 'string' && raw.slug.trim().length > 1
        ? slugifyTitle(raw.slug)
        : fallback?.slug || slugifyTitle(title);
    if (usedSlugs.has(slug)) {
      slug = `${slug}-${i + 1}`;
    }
    usedSlugs.add(slug);

    const content =
      typeof raw.content === 'string' && raw.content.trim().length > 0
        ? raw.content.trim().slice(0, 20000)
        : fallback?.content || buildDefaultArticleContent(title, excerpt, category);

    const pros = Array.isArray(raw.pros)
      ? raw.pros
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((item) => item.trim().slice(0, 160))
          .slice(0, 8)
      : fallback?.pros;

    const cons = Array.isArray(raw.cons)
      ? raw.cons
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((item) => item.trim().slice(0, 160))
          .slice(0, 8)
      : fallback?.cons;

    const keyTakeaways = Array.isArray(raw.keyTakeaways)
      ? raw.keyTakeaways
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((item) => item.trim().slice(0, 220))
          .slice(0, 6)
      : fallback?.keyTakeaways;

    const offerCards = Array.isArray(raw.offerCards)
      ? raw.offerCards
          .filter(
            (item): item is ArticleOfferCard =>
              Boolean(
                item &&
                  typeof item === 'object' &&
                  typeof item.name === 'string' &&
                  item.name.trim()
              )
          )
          .map((item) => ({
            name: item.name.trim().slice(0, 60),
            badge:
              typeof item.badge === 'string' && item.badge.trim()
                ? item.badge.trim().slice(0, 28).toUpperCase()
                : 'TOP PICK',
            highlight:
              typeof item.highlight === 'string'
                ? item.highlight.trim().slice(0, 120)
                : '',
            priceOrPayout:
              typeof item.priceOrPayout === 'string'
                ? item.priceOrPayout.trim().slice(0, 32)
                : '',
            ctaLabel:
              typeof item.ctaLabel === 'string' && item.ctaLabel.trim()
                ? item.ctaLabel.trim().slice(0, 36)
                : 'View Offer',
            ctaUrl:
              typeof item.ctaUrl === 'string' && item.ctaUrl.trim()
                ? item.ctaUrl.trim().slice(0, 300)
                : '/',
          }))
          .slice(0, 4)
      : fallback?.offerCards;

    const faqs = Array.isArray(raw.faqs)
      ? raw.faqs
          .filter(
            (item): item is ArticleFaqItem =>
              Boolean(
                item &&
                  typeof item === 'object' &&
                  typeof item.question === 'string' &&
                  item.question.trim() &&
                  typeof item.answer === 'string' &&
                  item.answer.trim()
              )
          )
          .map((item) => ({
            question: item.question.trim().slice(0, 200),
            answer: item.answer.trim().slice(0, 600),
          }))
          .slice(0, 8)
      : fallback?.faqs;

    cleaned.push({
      id,
      slug,
      title,
      excerpt,
      content,
      verdict:
        typeof raw.verdict === 'string' && raw.verdict.trim().length > 0
          ? raw.verdict.trim().slice(0, 500)
          : fallback?.verdict,
      keyTakeaways,
      offerCards,
      pros,
      cons,
      ctaLabel:
        typeof raw.ctaLabel === 'string' && raw.ctaLabel.trim().length > 0
          ? raw.ctaLabel.trim().slice(0, 80)
          : fallback?.ctaLabel,
      ctaUrl:
        typeof raw.ctaUrl === 'string' && raw.ctaUrl.trim().length > 0
          ? raw.ctaUrl.trim().slice(0, 300)
          : fallback?.ctaUrl,
      faqs,
      seoTitle:
        typeof raw.seoTitle === 'string' && raw.seoTitle.trim().length > 0
          ? raw.seoTitle.trim().slice(0, 90)
          : fallback?.seoTitle,
      metaDescription:
        typeof raw.metaDescription === 'string' &&
        raw.metaDescription.trim().length > 0
          ? raw.metaDescription.trim().slice(0, 180)
          : fallback?.metaDescription,
      focusKeyword:
        typeof raw.focusKeyword === 'string' &&
        raw.focusKeyword.trim().length > 0
          ? raw.focusKeyword.trim().slice(0, 80)
          : fallback?.focusKeyword,
      category,
      tag:
        typeof raw.tag === 'string' && raw.tag.trim().length > 0
          ? raw.tag.trim().slice(0, 32).toUpperCase()
          : category.toUpperCase(),
      author:
        typeof raw.author === 'string' && raw.author.trim().length > 0
          ? raw.author.trim().slice(0, 60)
          : 'Salim Conte',
      date:
        typeof raw.date === 'string' && raw.date.trim().length > 0
          ? raw.date.trim().slice(0, 40)
          : 'December 12, 2026',
      readTime:
        typeof raw.readTime === 'string' && raw.readTime.trim().length > 0
          ? raw.readTime.trim().slice(0, 24)
          : '7 min read',
      href: `/article?slug=${encodeURIComponent(slug)}`,
      imageUrl:
        typeof raw.imageUrl === 'string' &&
        (raw.imageUrl.startsWith('https://') ||
          raw.imageUrl.startsWith('http://') ||
          raw.imageUrl.startsWith('/') ||
          raw.imageUrl.startsWith('data:image/'))
          ? raw.imageUrl.trim()
          : fallback?.imageUrl || `https://picsum.photos/seed/${id}/800/500`,
      badge:
        typeof raw.badge === 'string' && raw.badge.trim().length > 0
          ? raw.badge.trim().slice(0, 32)
          : undefined,
      icon:
        typeof raw.icon === 'string' && /^[a-z0-9_]{2,32}$/.test(raw.icon.trim())
          ? raw.icon.trim()
          : undefined,
      iconColor:
        typeof raw.iconColor === 'string' &&
        /^#[0-9a-fA-F]{3,8}$/.test(raw.iconColor.trim())
          ? raw.iconColor.trim()
          : undefined,
      titleColor:
        typeof raw.titleColor === 'string' &&
        /^#[0-9a-fA-F]{3,8}$/.test(raw.titleColor.trim())
          ? raw.titleColor.trim()
          : undefined,
      excerptColor:
        typeof raw.excerptColor === 'string' &&
        /^#[0-9a-fA-F]{3,8}$/.test(raw.excerptColor.trim())
          ? raw.excerptColor.trim()
          : undefined,
      authorColor:
        typeof raw.authorColor === 'string' &&
        /^#[0-9a-fA-F]{3,8}$/.test(raw.authorColor.trim())
          ? raw.authorColor.trim()
          : undefined,
      titleSize:
        raw.titleSize === 'sm' ||
        raw.titleSize === 'md' ||
        raw.titleSize === 'lg' ||
        raw.titleSize === 'xl'
          ? raw.titleSize
          : undefined,
      excerptSize:
        raw.excerptSize === 'sm' ||
        raw.excerptSize === 'md' ||
        raw.excerptSize === 'lg' ||
        raw.excerptSize === 'xl'
          ? raw.excerptSize
          : undefined,
      scheduledDate:
        typeof raw.scheduledDate === 'string' && raw.scheduledDate.trim()
          ? raw.scheduledDate.trim().slice(0, 32)
          : undefined,
      revisions: Array.isArray(raw.revisions)
        ? raw.revisions
            .filter(
              (r): r is ArticleRevision =>
                Boolean(
                  r &&
                    typeof r === 'object' &&
                    typeof r.savedAt === 'string' &&
                    typeof r.title === 'string' &&
                    typeof r.content === 'string'
                )
            )
            .slice(0, 5)
            .map((r) => ({
              savedAt: r.savedAt.slice(0, 40),
              title: r.title.slice(0, 180),
              excerpt: typeof r.excerpt === 'string' ? r.excerpt.slice(0, 320) : '',
              content: r.content.slice(0, 20000),
              verdict:
                typeof r.verdict === 'string' ? r.verdict.slice(0, 500) : undefined,
            }))
        : undefined,
      featured: Boolean(raw.featured),
      trending: Boolean(raw.trending),
      status:
        raw.status === 'draft' ||
        raw.status === 'scheduled' ||
        raw.status === 'trash'
          ? raw.status
          : 'published',
    });
  }

  return cleaned.length > 0 ? cleaned : null;
}

export function filterPostsByCategory(
  posts: EditorialPost[],
  category: string
): EditorialPost[] {
  const published = posts.filter((p) => p.status === 'published');
  if (category === 'All' || category === 'Latest 2027 Guides') {
    return published;
  }
  const matches = published.filter((p) => p.category === category);
  return matches.length > 0 ? matches : published;
}