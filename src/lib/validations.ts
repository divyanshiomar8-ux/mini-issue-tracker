import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name kam se kam 2 letters ka hona chahiye').max(60),
  email: z.string().trim().email('Sahi email address daalein'),
  password: z.string().min(6, 'Password kam se kam 6 characters ka hona chahiye').max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Sahi email address daalein'),
  password: z.string().min(1, 'Password zaroori hai'),
});

export const createIssueSchema = z.object({
  title: z.string().trim().min(3, 'Title kam se kam 3 letters ka hona chahiye').max(120),
  description: z.string().trim().min(5, 'Description kam se kam 5 letters ka hona chahiye').max(2000),
  priority: z.enum(['Low', 'Medium', 'High']).default('Medium'),
  status: z.enum(['Open', 'In Progress', 'Resolved']).default('Open'),
});

export const updateIssueSchema = createIssueSchema.partial();