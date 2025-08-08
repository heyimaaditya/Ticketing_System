"use client";

import useSWR from "swr";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { commentSchema, ratingSchema } from "@/lib/schemas";
import api from "@/lib/api";
import { toast } from "sonner";
import Link from "next/link";
import { Star } from "lucide-react";
import { useState } from "react";

// Types
type Ticket = {
    id: number;
    subject: string;
    description: string;
    status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
    createdBy: string;
    assignedTo: string;
    createdAt: string;
    comments: Comment[];
};

type Comment = {
    id: number;
    content: string;
    authorName: string;
    createdAt: string;
};

// Data Fetcher for SWR
const fetcher = (url: string) => api.get(url).then(res => res.data);

// Ticket Table Component
export function TicketsTable() {
    const { data, error } = useSWR('/tickets', fetcher);

    if (error) return <div>Failed to load tickets.</div>;
    if (!data) return <div>Loading...</div>;

    const getStatusVariant = (status: Ticket['status']) => {
        switch(status) {
            case 'OPEN': return 'default';
            case 'IN_PROGRESS': return 'secondary';
            case 'RESOLVED': return 'outline';
            case 'CLOSED': return 'destructive';
            default: return 'default';
        }
    }

    return (
        <Card>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Subject</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Created At</TableHead>
                        <TableHead>Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.content.map((ticket: Ticket) => (
                        <TableRow key={ticket.id}>
                            <TableCell className="font-medium">{ticket.subject}</TableCell>
                            <TableCell>
                                <Badge variant={getStatusVariant(ticket.status)}>{ticket.status.replace('_', ' ')}</Badge>
                            </TableCell>
                            <TableCell>{ticket.priority}</TableCell>
                            <TableCell>{new Date(ticket.createdAt).toLocaleDateString()}</TableCell>
                            <TableCell>
                                <Link href={`/tickets/${ticket.id}`}>
                                    <Button variant="outline" size="sm">View</Button>
                                </Link>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </Card>
    );
}

// Ticket Details Component (for single ticket page)
export function TicketDetails({ ticket }: { ticket: Ticket }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Ticket Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex justify-between">
                    <span className="font-semibold">Status:</span>
                    <Badge>{ticket.status.replace('_', ' ')}</Badge>
                </div>
                <div className="flex justify-between">
                    <span className="font-semibold">Priority:</span>
                    <span>{ticket.priority}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                    <span className="font-semibold">Created by:</span>
                    <span>{ticket.createdBy}</span>
                </div>
                <div className="flex justify-between">
                    <span className="font-semibold">Assigned to:</span>
                    <span>{ticket.assignedTo}</span>
                </div>
                <Separator />
                <div className="flex flex-col">
                    <span className="font-semibold">Description:</span>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{ticket.description}</p>
                </div>
            </CardContent>
        </Card>
    );
}

// Comment Section Component
export function CommentSection({ ticket, onCommentAdded }: { ticket: Ticket; onCommentAdded: () => void; }) {
    const form = useForm<z.infer<typeof commentSchema>>({
        resolver: zodResolver(commentSchema),
        defaultValues: { content: "" }
    });

    async function onSubmit(values: z.infer<typeof commentSchema>) {
        try {
            await api.post(`/tickets/${ticket.id}/comments`, values.content, {
                headers: { 'Content-Type': 'text/plain'}
            });
            toast.success("Comment added.");
            form.reset();
            onCommentAdded();
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to add comment.");
        }
    }
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>Comments</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {ticket.comments.map(comment => (
                        <div key={comment.id} className="p-3 bg-gray-100 dark:bg-gray-800 rounded-md">
                            <div className="flex justify-between items-center text-sm mb-1">
                                <span className="font-semibold">{comment.authorName}</span>
                                <span className="text-gray-500">{new Date(comment.createdAt).toLocaleString()}</span>
                            </div>
                            <p>{comment.content}</p>
                        </div>
                    ))}
                </div>
                <Separator className="my-6" />
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="content"
                            render={({ field }) => (
                                <FormItem>
                                    <Textarea placeholder="Add a comment..." {...field} />
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit">Add Comment</Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}

// Ticket Actions Component (for agents/admins)
export function TicketActions({ ticket, userRole, onActionSuccess }: { ticket: Ticket; userRole: string | undefined, onActionSuccess: () => void; }) {
    const { data: agents } = useSWR(userRole === 'ADMIN' ? '/admin/users' : null, fetcher);

    const handleStatusChange = async (status: string) => {
        try {
            await api.put(`/tickets/${ticket.id}/status?status=${status}`);
            toast.success("Ticket status updated.");
            onActionSuccess();
        } catch(e: any) {
            toast.error(e.response?.data?.message || "Failed to update status.")
        }
    }
    
    const handleAssign = async (agentId: string) => {
         try {
            await api.put(`/tickets/${ticket.id}/assign?agentId=${agentId}`);
            toast.success("Ticket assigned successfully.");
            onActionSuccess();
        } catch(e: any) {
            toast.error(e.response?.data?.message || "Failed to assign ticket.")
        }
    }

    if (!userRole || !['SUPPORT_AGENT', 'ADMIN'].includes(userRole)) {
        return <RateTicketAction ticket={ticket} />;
    }

    return (
        <div className="flex gap-2">
            <Dialog>
                <DialogTrigger asChild>
                    <Button variant="outline">Update Status</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader><DialogTitle>Update Ticket Status</DialogTitle></DialogHeader>
                    <div className="grid gap-4 py-4">
                        <Button onClick={() => handleStatusChange("IN_PROGRESS")}>Set to In Progress</Button>
                        <Button onClick={() => handleStatusChange("RESOLVED")}>Set to Resolved</Button>
                        <Button onClick={() => handleStatusChange("CLOSED")} variant="destructive">Set to Closed</Button>
                    </div>
                </DialogContent>
            </Dialog>
            {userRole === 'ADMIN' && agents && (
                 <Dialog>
                    <DialogTrigger asChild>
                        <Button>Assign Ticket</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader><DialogTitle>Assign Ticket</DialogTitle></DialogHeader>
                        <div className="grid gap-4 py-4">
                             <Select onValueChange={handleAssign}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select an agent" />
                                </SelectTrigger>
                                <SelectContent>
                                    {agents.filter((u: any) => u.role === 'SUPPORT_AGENT').map((agent: any) => (
                                        <SelectItem key={agent.id} value={agent.id.toString()}>{agent.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}

// Rate Ticket Component
function RateTicketAction({ ticket }: { ticket: Ticket }) {
    const [rating, setRating] = useState(0);
    const form = useForm<z.infer<typeof ratingSchema>>({
        resolver: zodResolver(ratingSchema),
        defaultValues: { stars: 0, feedback: ""}
    });

    if (ticket.status !== 'RESOLVED' && ticket.status !== 'CLOSED') {
        return null;
    }

    const onSubmit = async (values: z.infer<typeof ratingSchema>) => {
        try {
            await api.post(`/tickets/${ticket.id}/rate`, {...values, stars: rating});
            toast.success("Thank you for your feedback!");
        } catch (e: any) {
            toast.error(e.response?.data?.message || "Failed to submit rating.");
        }
    }

    return (
        <Dialog>
            <DialogTrigger asChild><Button>Rate Resolution</Button></DialogTrigger>
            <DialogContent>
                <DialogHeader><DialogTitle>Rate this Ticket</DialogTitle></DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                         <div className="flex justify-center space-x-1">
                            {[1,2,3,4,5].map(star => (
                                <Star 
                                    key={star} 
                                    className={`cursor-pointer ${rating >= star ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                                    onClick={() => setRating(star)} 
                                />
                            ))}
                        </div>
                        <FormField control={form.control} name="feedback" render={({field}) => (
                            <FormItem>
                                <Textarea placeholder="Optional feedback..." {...field} />
                            </FormItem>
                        )} />
                        <Button type="submit">Submit Rating</Button>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}