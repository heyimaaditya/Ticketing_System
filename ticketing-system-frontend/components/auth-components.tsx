"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { loginSchema, registerSchema } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import api from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import Link from "next/link";
import { useState } from "react";

type AuthFormType = "login" | "register";

export function AuthForm({ type }: { type: AuthFormType }) {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const schema = type === "login" ? loginSchema : registerSchema;

  const form = useForm<z.infer<typeof loginSchema> | z.infer<typeof registerSchema>>({
    resolver: zodResolver(schema),
    defaultValues:
      type === "login"
        ? { email: "", password: "" }
        : { name: "", email: "", password: "", role: "USER" },
  });

  async function onSubmit(values: z.infer<typeof schema>) {
    setIsLoading(true);
    try {
      if (type === "login") {
        const response = await api.post("/auth/login", values);
        login(response.data.jwttoken);
        toast.success("Logged in successfully!");
      } else {
        await api.post("/auth/register", values);
        toast.success("Registration successful! Please log in.");
        // Optional: redirect to login after registration
      }
    } catch (error: any) {
        toast.error(error.response?.data?.message || "An error occurred.");
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <Card className="w-[400px]">
      <CardHeader>
        <CardTitle>{type === "login" ? "Login" : "Register"}</CardTitle>
        <CardDescription>
          {type === "login"
            ? "Enter your credentials to access your account."
            : "Create a new account."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {type === "register" && (
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="user@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {type === "register" && (
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a role" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            <SelectItem value="USER">Regular User</SelectItem>
                            <SelectItem value="SUPPORT_AGENT">Support Agent</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Processing..." : (type === "login" ? "Login" : "Register")}
            </Button>
          </form>
        </Form>
        <div className="mt-4 text-center text-sm">
            {type === 'login' ? "Don't have an account?" : "Already have an account?"}
            <Link href={type === 'login' ? '/register' : '/login'} className="underline ml-1">
                {type === 'login' ? 'Sign up' : 'Sign in'}
            </Link>
        </div>
      </CardContent>
    </Card>
  );
}