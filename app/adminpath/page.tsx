import type { Metadata } from 'next';
import AdminWorkspaceClient from '@/components/AdminWorkspaceClient';

export const metadata: Metadata = {
  title: 'IQTools WP-Admin',
  description:
    'Protected WordPress-style admin panel for managing posts, Lifehacker-style homepage blocks, and 2027 benchmarks on IQTools.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPathPage() {
  return (
    <section className="min-h-screen w-full bg-[#F0F2F5]">
      <AdminWorkspaceClient />
    </section>
  );
}