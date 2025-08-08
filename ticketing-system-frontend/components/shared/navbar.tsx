"use client";

import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import { Button } from "../ui/button";

export function Navbar() {
  const { user, logout } = useAuth();
  const isAdmin = user?.roles[0]?.authority === "ADMIN";

  return (
    <nav className="bg-white dark:bg-gray-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="text-xl font-bold text-gray-800 dark:text-white">
                Ticketing System
            </Link>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <Link href="/" className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 px-3 py-2 rounded-md text-sm font-medium">
                  My Tickets
                </Link>
                {isAdmin && (
                  <Link href="/admin/users" className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 px-3 py-2 rounded-md text-sm font-medium">
                    Admin Panel
                  </Link>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center">
            <span className="text-gray-800 dark:text-gray-300 mr-4">
              Hello, {user?.sub}
            </span>
            <Button onClick={logout} variant="outline">Logout</Button>
          </div>
        </div>
      </div>
    </nav>
  );
}