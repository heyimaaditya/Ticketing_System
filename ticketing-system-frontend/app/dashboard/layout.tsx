import { Navbar } from "@/components/shared/navbar";
import withAuth from "@/components/shared/with-auth";

function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <main>
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            {children}
        </div>
      </main>
    </div>
  );
}

export default withAuth(DashboardLayout);