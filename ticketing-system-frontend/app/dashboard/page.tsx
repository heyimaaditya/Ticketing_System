"use client"
import { TicketsTable } from "@/components/ticket-components";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function DashboardPage() {
    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">My Tickets</h1>
                <Link href="/tickets/new">
                    <Button>Create New Ticket</Button>
                </Link>
            </div>
            <TicketsTable />
        </div>
    )
}