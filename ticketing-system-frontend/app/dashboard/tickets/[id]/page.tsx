"use client";

import { TicketDetails, CommentSection, TicketActions } from "@/components/ticket-components";
import api from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import useSWR from "swr";

const fetcher = (url: string) => api.get(url).then(res => res.data);

export default function TicketDetailPage({ params }: { params: { id: string } }) {
    const { id } = params;
    const { user } = useAuth();
    const { data: ticket, error, mutate } = useSWR(`/tickets/${id}`, fetcher);

    if (error) return <div className="text-red-500">Failed to load ticket details.</div>;
    if (!ticket) return <div>Loading...</div>;

    const userRole = user?.roles[0]?.authority;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-start">
                <h1 className="text-3xl font-bold">{ticket.subject}</h1>
                <TicketActions ticket={ticket} userRole={userRole} onActionSuccess={mutate} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <CommentSection ticket={ticket} onCommentAdded={mutate} />
                </div>
                <div className="lg:col-span-1">
                    <TicketDetails ticket={ticket} />
                </div>
            </div>
        </div>
    );
}