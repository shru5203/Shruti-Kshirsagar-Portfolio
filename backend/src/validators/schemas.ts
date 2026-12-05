import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .url("Must be a valid URL")
  .optional()
  .or(z.literal(""))
  .nullable()
  .transform((val) => (val ? val : null));

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const projectInputSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(160),
  slug: z.string().trim().max(180).optional(),
  summary: z.string().trim().min(10, "Summary is required").max(500),
  description: z.string().trim().min(10, "Description is required"),
  highlights: z.array(z.string().trim().min(1)).optional().default([]),
  role: z.string().trim().min(2, "Role is required").max(120),
  category: z.string().trim().min(2).max(60).default("Full Stack"),
  imageUrl: z
    .string()
    .trim()
    .max(300)
    .optional()
    .nullable()
    .transform((val) => (val ? val : null)),
  githubUrl: optionalUrl,
  liveUrl: optionalUrl,
  featured: z.boolean().optional().default(false),
  published: z.boolean().optional().default(true),
  sortOrder: z.number().int().min(0).optional().default(0),
  technologies: z.array(z.string().trim().min(1)).optional().default([]),
});

export const experienceInputSchema = z.object({
  company: z.string().trim().min(2, "Company is required").max(160),
  position: z.string().trim().min(2, "Position is required").max(160),
  location: z.string().trim().min(2, "Location is required").max(120),
  startDate: z.string().trim().min(2, "Start date is required").max(60),
  endDate: z.string().trim().min(2, "End date is required").max(60),
  description: z.string().trim().min(10, "Description is required"),
  highlights: z.array(z.string().trim().min(1)).optional().default([]),
  technologies: z.array(z.string().trim().min(1)).optional().default([]),
  sortOrder: z.number().int().min(0).optional().default(0),
});

export const skillInputSchema = z.object({
  name: z.string().trim().min(1, "Skill name is required").max(80),
  category: z.string().trim().min(2, "Category is required").max(80),
  sortOrder: z.number().int().min(0).optional().default(0),
});

export const contactInputSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  subject: z.string().trim().min(2, "Subject is required").max(180),
  message: z
    .string()
    .trim()
    .min(5, "Message must be at least 5 characters")
    .max(4000),
  website: z.string().optional(), // honeypot field
});
