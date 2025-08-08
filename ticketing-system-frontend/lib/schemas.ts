import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(1, { message: "Password is required" }),
});

export const registerSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  email: z.string().email(),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
  role: z.enum(["USER", "SUPPORT_AGENT"]),
});

export const ticketSchema = z.object({
    subject: z.string().min(1, {message: "Subject is required"}),
    description: z.string().min(1, {message: "Description is required"}),
    priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"])
})

export const commentSchema = z.object({
    content: z.string().min(1, {message: "Comment cannot be empty"})
})

export const ratingSchema = z.object({
    stars: z.number().min(1).max(5),
    feedback: z.string().optional()
})