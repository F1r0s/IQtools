export type PostCategory =
  | 'AI & Automation'
  | 'Best Hosting in 2027'
  | 'Make Money & CPA Networks'
  | 'Guides & How-Tos';

export interface EditorialPost {
  id: string;
  title: string;
  excerpt: string;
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
  featured?: boolean;
  trending?: boolean;
  status: 'published' | 'draft';
}

export const LOCAL_POSTS_STORAGE_KEY = 'iqtools_posts_v1';

export const POST_CATEGORIES: PostCategory[] = [
  'AI & Automation',
  'Best Hosting in 2027',
  'Make Money & CPA Networks',
  'Guides & How-Tos',
];

export const DEFAULT_EDITORIAL_POSTS: EditorialPost[] = [
  {
    id: 'post-workflow-2027',
    title:
      'Workflow Orchestration in 2027: Make vs. n8n vs. Zapier at 50,000 Monthly Operations',
    excerpt:
      'When multi-step AI agents introduce JSON retries and webhook fan-out, real monthly spend diverges by up to 4.8x across top platforms.',
    category: 'AI & Automation',
    tag: 'AI AUTOMATION',
    author: 'Salim Conte',
    date: 'December 12, 2026',
    readTime: '11 min read',
    href: '/evaluations',
    imageUrl: 'https://picsum.photos/seed/iqtools-ai-workflow-2027/960/560',
    badge: '2027 Lead Audit',
    featured: true,
    trending: true,
    status: 'published',
  },
  {
    id: 'post-hosting-cloudways-kinsta',
    title:
      'Best Web Hosting in 2027: Cloudways vs. Kinsta vs. Hostinger Speed & Renewal Audit',
    excerpt:
      'We measured real global TTFB, Core Web Vitals, and hidden 48-month renewal price jumps across 9 hosting providers.',
    category: 'Best Hosting in 2027',
    tag: 'HOSTING 2027',
    author: 'Salim Conte',
    date: 'December 11, 2026',
    readTime: '9 min read',
    href: '/benchmarks',
    imageUrl: 'https://picsum.photos/seed/iqtools-hosting-speed-2027/800/500',
    badge: 'Top Pick',
    featured: true,
    trending: true,
    status: 'published',
  },
  {
    id: 'post-cpa-weekly-2027',
    title:
      'Top 7 CPA Networks Paying Weekly in 2027 (Approval Speed, Hold Periods & EPC)',
    excerpt:
      'MaxBounty, MyLead, CPAlead, and Perform[cb] audited on real approval difficulty, payout thresholds, and offer conversion rates.',
    category: 'Make Money & CPA Networks',
    tag: 'CPA NETWORKS',
    author: 'Salim Conte',
    date: 'December 11, 2026',
    readTime: '10 min read',
    href: '/benchmarks',
    imageUrl: 'https://picsum.photos/seed/iqtools-cpa-payouts-2027/800/500',
    badge: 'Verified Payouts',
    featured: true,
    trending: true,
    status: 'published',
  },
  {
    id: 'post-selfhost-n8n-vps',
    title: 'Self-Hosting n8n on a $6 VPS: Complete 2027 Production Stack',
    excerpt:
      'Step-by-step Docker, Postgres, and webhook uptime blueprint for running unlimited AI automations safely under $25/mo.',
    category: 'AI & Automation',
    tag: 'SELF-HOSTING',
    author: 'Salim Conte',
    date: 'December 10, 2026',
    readTime: '8 min read',
    href: '/evaluations',
    imageUrl: 'https://picsum.photos/seed/iqtools-n8n-vps/800/500',
    trending: true,
    status: 'published',
  },
  {
    id: 'post-recurring-saas-affiliates',
    title:
      'Recurring SaaS Affiliate Programs Paying 30%–60% Lifetime Commissions in 2027',
    excerpt:
      'Why B2B recurring commissions on PartnerStack, Impact, and Systeme.io outperform display ads on new authority blogs.',
    category: 'Make Money & CPA Networks',
    tag: 'RECURRING INCOME',
    author: 'Salim Conte',
    date: 'December 10, 2026',
    readTime: '8 min read',
    href: '/benchmarks',
    imageUrl: 'https://picsum.photos/seed/iqtools-recurring-saas/800/500',
    trending: true,
    status: 'published',
  },
  {
    id: 'post-ai-lead-enrichment',
    title: 'Best AI Lead-Enrichment & Outreach Automations for Lean Agencies',
    excerpt:
      'Comparing API token spend, CRM sync reliability, and email deliverability across automated 2027 B2B pipelines.',
    category: 'AI & Automation',
    tag: 'AI AGENTS',
    author: 'Salim Conte',
    date: 'December 9, 2026',
    readTime: '7 min read',
    href: '/evaluations',
    imageUrl: 'https://picsum.photos/seed/iqtools-ai-agents/800/500',
    featured: true,
    status: 'published',
  },
  {
    id: 'post-zapier-alternatives',
    title: '5 Zapier Alternatives That Cut Multi-Step Automation Spend by 75%',
    excerpt:
      'Side-by-side unit economics once your automated workflows pass 25,000 monthly webhook tasks.',
    category: 'AI & Automation',
    tag: 'TOOL AUDITS',
    author: 'Salim Conte',
    date: 'December 8, 2026',
    readTime: '6 min read',
    href: '/benchmarks',
    imageUrl: 'https://picsum.photos/seed/iqtools-zapier-alt/800/500',
    status: 'published',
  },
  {
    id: 'post-ai-content-pipeline',
    title: 'How to Build Automated AI Research & Publishing Pipelines Under $30/mo',
    excerpt:
      'Using structured schemas, verification checklists, and automated price monitoring without publishing thin AI slop.',
    category: 'AI & Automation',
    tag: 'BLUEPRINT',
    author: 'Salim Conte',
    date: 'December 7, 2026',
    readTime: '9 min read',
    href: '/methodology',
    imageUrl: 'https://picsum.photos/seed/iqtools-ai-pipeline/800/500',
    status: 'published',
  },
  {
    id: 'post-hostinger-2027-review',
    title: 'Hostinger 2027 Review: Still the Best Starter Host for New Blogs?',
    excerpt:
      'LiteSpeed caching benchmarks, real 48-month renewal math, and Core Web Vitals tests for AdSense readiness.',
    category: 'Best Hosting in 2027',
    tag: 'BUDGET HOSTING',
    author: 'Salim Conte',
    date: 'December 9, 2026',
    readTime: '7 min read',
    href: '/benchmarks',
    imageUrl: 'https://picsum.photos/seed/iqtools-hostinger-2027/800/500',
    status: 'published',
  },
  {
    id: 'post-vps-nextjs-edge',
    title: 'Best VPS & Edge Hosting for Next.js, AI Tools & Self-Hosted n8n',
    excerpt:
      'Hetzner, DigitalOcean, Vercel, and Vultr benchmarked on price per vCPU, egress bandwidth, and cold-start speed.',
    category: 'Best Hosting in 2027',
    tag: 'CLOUD & VPS',
    author: 'Salim Conte',
    date: 'December 8, 2026',
    readTime: '10 min read',
    href: '/benchmarks',
    imageUrl: 'https://picsum.photos/seed/iqtools-vps-edge/800/500',
    featured: true,
    status: 'published',
  },
  {
    id: 'post-hosting-renewal-traps',
    title: 'Hidden Hosting Renewal Traps to Avoid Before Launching Your Site in 2027',
    excerpt:
      'How $2.99 introductory promos jump 400% on renewal—and the transparent cloud hosts with honest flat billing.',
    category: 'Best Hosting in 2027',
    tag: 'BUYER GUIDE',
    author: 'Salim Conte',
    date: 'December 7, 2026',
    readTime: '6 min read',
    href: '/methodology',
    imageUrl: 'https://picsum.photos/seed/iqtools-hosting-traps/800/500',
    status: 'published',
  },
  {
    id: 'post-kinsta-wpengine',
    title: 'Kinsta vs. WP Engine in 2027: Managed Performance & Affiliate Payouts',
    excerpt:
      'Stress-testing 100k monthly readers on managed enterprise WordPress stacks with 60-day to 180-day cookie tracking.',
    category: 'Best Hosting in 2027',
    tag: 'MANAGED CLOUD',
    author: 'Salim Conte',
    date: 'December 6, 2026',
    readTime: '8 min read',
    href: '/benchmarks',
    imageUrl: 'https://picsum.photos/seed/iqtools-kinsta-wpe/800/500',
    status: 'published',
  },
  {
    id: 'post-maxbounty-mylead-cpalead',
    title: 'MaxBounty vs. MyLead vs. CPAlead: Which Approves Fastest in 2027?',
    excerpt:
      'Exact manager interview tips, allowed traffic sources, and minimum withdrawal rules for new publishers.',
    category: 'Make Money & CPA Networks',
    tag: 'CPA APPROVAL',
    author: 'Salim Conte',
    date: 'December 9, 2026',
    readTime: '8 min read',
    href: '/benchmarks',
    imageUrl: 'https://picsum.photos/seed/iqtools-cpa-approval/800/500',
    featured: true,
    status: 'published',
  },
  {
    id: 'post-affiliates-vs-adsense',
    title: 'High-Ticket Hosting & SaaS Affiliates vs. AdSense: Real 2027 RPM Math',
    excerpt:
      'Why 10,000 commercial comparison visitors routinely out-earn 200,000 generic informational ad pageviews.',
    category: 'Make Money & CPA Networks',
    tag: 'MONETIZATION',
    author: 'Salim Conte',
    date: 'December 8, 2026',
    readTime: '9 min read',
    href: '/evaluations',
    imageUrl: 'https://picsum.photos/seed/iqtools-rpm-math/800/500',
    status: 'published',
  },
  {
    id: 'post-geo-seo-2027',
    title: 'How to Structure Comparison Pages for Google AI Overviews & Passive CPA Clicks',
    excerpt:
      'Answer-first verdict boxes, HTML comparison tables, and email follow-up sequences that convert in 2027.',
    category: 'Guides & How-Tos',
    tag: '2027 SEO & GEO',
    author: 'Salim Conte',
    date: 'December 6, 2026',
    readTime: '10 min read',
    href: '/methodology',
    imageUrl: 'https://picsum.photos/seed/iqtools-geo-seo/800/500',
    status: 'published',
  },
];

export function cloneDefaultPosts(): EditorialPost[] {
  return DEFAULT_EDITORIAL_POSTS.map((post) => ({ ...post }));
}

export function createEmptyPost(
  category: PostCategory = 'AI & Automation'
): EditorialPost {
  const id = `post-${Math.random().toString(36).slice(2, 8)}`;
  const tagMap: Record<PostCategory, string> = {
    'AI & Automation': 'AI AUTOMATION',
    'Best Hosting in 2027': 'HOSTING 2027',
    'Make Money & CPA Networks': 'CPA NETWORKS',
    'Guides & How-Tos': '2027 GUIDE',
  };

  return {
    id,
    title: 'New 2027 IQTools Guide Title',
    excerpt:
      'Write a crisp 1–2 sentence summary highlighting real pricing, speed benchmarks, or verified payout takeaways.',
    category,
    tag: tagMap[category],
    author: 'Salim Conte',
    date: new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    readTime: '7 min read',
    href: '/evaluations',
    imageUrl: `https://picsum.photos/seed/${id}/800/500`,
    featured: false,
    trending: false,
    status: 'published',
  };
}

export function sanitizePosts(input: unknown): EditorialPost[] | null {
  if (!Array.isArray(input) || input.length === 0) return null;
  const validCategories = new Set<PostCategory>(POST_CATEGORIES);
  const cleaned: EditorialPost[] = [];

  for (let i = 0; i < input.length; i++) {
    const raw = input[i] as Partial<EditorialPost> | null;
    if (!raw || typeof raw !== 'object') continue;
    const title =
      typeof raw.title === 'string' && raw.title.trim().length > 0
        ? raw.title.trim().slice(0, 180)
        : 'Untitled Post';

    const category = validCategories.has(raw.category as PostCategory)
      ? (raw.category as PostCategory)
      : 'AI & Automation';

    const id =
      typeof raw.id === 'string' && raw.id.trim().length > 1
        ? raw.id.trim().slice(0, 60)
        : `post-${i + 1}`;

    cleaned.push({
      id,
      title,
      excerpt:
        typeof raw.excerpt === 'string' ? raw.excerpt.trim().slice(0, 320) : '',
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
      href:
        typeof raw.href === 'string' && raw.href.trim().length > 0
          ? raw.href.trim()
          : '/evaluations',
      imageUrl:
        typeof raw.imageUrl === 'string' &&
        (raw.imageUrl.startsWith('https://') ||
          raw.imageUrl.startsWith('http://') ||
          raw.imageUrl.startsWith('/') ||
          raw.imageUrl.startsWith('data:image/'))
          ? raw.imageUrl.trim()
          : `https://picsum.photos/seed/${id}/800/500`,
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
      featured: Boolean(raw.featured),
      trending: Boolean(raw.trending),
      status: raw.status === 'draft' ? 'draft' : 'published',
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