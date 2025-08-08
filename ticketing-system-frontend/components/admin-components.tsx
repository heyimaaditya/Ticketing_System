"use client";

import useSWR from 'swr';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Trash2, UserCog } from "lucide-react";
import api from '@/lib/api';
import { toast } from 'sonner';

// Types
type User = {
    id: number;
    name: string;
    email: string;
    role: 'USER' | 'SUPPORT_AGENT' | 'ADMIN';
};

// Data Fetcher
const fetcher = (url: string) => api.get(url).then(res => res.data);

// Main Users Table Component
export function UsersTable() {
    const { data: users, error, mutate } = useSWR<User[]>('/admin/users', fetcher);

    if (error) return <div>Failed to load users.</div>;
    if (!users) return <div>Loading...</div>;

    const handleRoleChange = async (userId: number, newRole: User['role']) => {
        try {
            await api.put(`/admin/users/${userId}/role?role=${newRole}`);
            toast.success("User role updated successfully.");
            mutate(); // Re-fetch the user list
        } catch (e: any) {
            toast.error(e.response?.data?.message || "Failed to update role.");
        }
    };

    const handleDeleteUser = async (userId: number) => {
        if(confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
            try {
                await api.delete(`/admin/users/${userId}`);
                toast.success("User deleted successfully.");
                mutate();
            } catch (e: any) {
                toast.error(e.response?.data?.message || "Failed to delete user.");
            }
        }
    };

    return (
        <Card>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.map((user) => (
                        <TableRow key={user.id}>
                            <TableCell>{user.name}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>
                                <Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'}>
                                    {user.role.replace('_', ' ')}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                            <span className="sr-only">Open menu</span>
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem onClick={() => handleRoleChange(user.id, 'USER')}>
                                            <UserCog className="mr-2 h-4 w-4" />
                                            <span>Make User</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleRoleChange(user.id, 'SUPPORT_AGENT')}>
                                            <UserCog className="mr-2 h-4 w-4" />
                                            <span>Make Support Agent</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleRoleChange(user.id, 'ADMIN')}>
                                            <UserCog className="mr-2 h-4 w-4" />
                                            <span>Make Admin</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="text-red-600" onClick={() => handleDeleteUser(user.id)}>
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            <span>Delete User</span>
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </Card>
    );
}