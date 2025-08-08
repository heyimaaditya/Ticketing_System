"use client";

import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { toast } from 'react-toastify';

function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user?.roles[0]?.authority !== 'ADMIN') {
      // If not loading and not an admin, redirect away
      toast.error("Access Denied: You are not an administrator.");
      router.push('/');
    }
  }, [user, loading, router]);

  if (loading || user?.roles[0]?.authority !== 'ADMIN') {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Verifying admin privileges...</p>
      </div>
    );
  }

  return (
    <div>
        <div className="border-b mb-6">
            <nav className="flex space-x-4">
                <Link href="/admin/users" className="py-4 px-1 inline-flex items-center gap-2 text-sm font-medium whitespace-nowrap text-gray-500 hover:text-blue-600">
                    User Management
                </Link>
                {/* Add more admin links here if needed, e.g., for all tickets */}
            </nav>
        </div>
        {children}
    </div>
  );
}

export default AdminLayout;