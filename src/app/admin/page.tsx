// src/app/admin/page.tsx
import { createClient } from '@/lib/supabase-server';
import Link from 'next/link';
import { Suspense } from 'react';

// 1. Separate the dynamic data fetching into its own Server Component
async function DashboardStats() {
  const supabase = await createClient();
  
  // Fetch real operational metrics
  const [
    { count: rfqCount },
    { count: enquiryCount },
    { count: submissionCount }
  ] = await Promise.all([
    supabase.from('corporate_rfqs').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('product_enquiries').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('computer_village_submissions').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
  ]);

  const stats = [
    { 
      title: 'Pending Corporate RFQs', 
      value: rfqCount ?? 0, 
      href: '/admin/corporate-rfqs', 
      color: 'bg-blue-50 text-blue-700 border-blue-200' 
    },
    { 
      title: 'New Product Enquiries', 
      value: enquiryCount ?? 0, 
      href: '/admin/enquiries', 
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200' 
    },
    { 
      title: 'Computer Village Submissions', 
      value: submissionCount ?? 0, 
      href: '/admin/computer-village', 
      color: 'bg-amber-50 text-amber-700 border-amber-200' 
    },
  ];

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat) => (
        <Link 
          key={stat.title} 
          href={stat.href}
          className={`group rounded-2xl border p-6 transition-all hover:shadow-lg ${stat.color}`}
        >
          <h3 className="text-sm font-semibold uppercase tracking-wide opacity-80">{stat.title}</h3>
          <p className="mt-4 text-4xl font-bold">{stat.value}</p>
          <p className="mt-2 text-sm font-medium underline decoration-2 underline-offset-4 group-hover:decoration-current">
            View details →
          </p>
        </Link>
      ))}
    </div>
  );
}

// 2. Create a sleek loading skeleton for the streaming fallback
function DashboardStatsSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="rounded-2xl border bg-gray-100 p-6 animate-pulse">
          <div className="h-4 w-1/2 bg-gray-200 rounded mb-4"></div>
          <div className="h-10 w-1/3 bg-gray-200 rounded"></div>
        </div>
      ))}
    </div>
  );
}

// 3. Main page component (Static shell)
export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">IDEYCV Operations Dashboard</h1>
          <p className="mt-2 text-gray-600">Central command for Computer Village platform management.</p>
        </header>

        {/* 🚨 CRITICAL FIX: Wrap dynamic data in Suspense for Next.js 16 Cache Components */}
        <Suspense fallback={<DashboardStatsSkeleton />}>
          <DashboardStats />
        </Suspense>

        {/* Quick Actions Section */}
        <section className="mt-12">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/admin/computer-village" className="rounded-xl border bg-white p-4 text-center font-medium text-gray-700 shadow-sm hover:bg-gray-50 hover:text-[#00B3A4] transition">
              Moderate Submissions
            </Link>
            <Link href="/admin/publish" className="rounded-xl border bg-white p-4 text-center font-medium text-gray-700 shadow-sm hover:bg-gray-50 hover:text-[#00B3A4] transition">
              Publish News / Opportunities
            </Link>
            <Link href="/admin/products" className="rounded-xl border bg-white p-4 text-center font-medium text-gray-700 shadow-sm hover:bg-gray-50 hover:text-[#00B3A4] transition">
              Manage Product Catalogue
            </Link>
            <Link href="/admin/repairs" className="rounded-xl border bg-white p-4 text-center font-medium text-gray-700 shadow-sm hover:bg-gray-50 hover:text-[#00B3A4] transition">
              View Repair Jobs
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}