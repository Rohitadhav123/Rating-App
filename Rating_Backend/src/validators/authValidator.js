import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name: z.string()
      .min(20, 'Name must be at least 20 characters long')
      .max(60, 'Name must not exceed 60 characters'),
      
    email: z.string()
      .email('Invalid email address format'),
      
    password: z.string()
      .min(8, 'Password must be at least 8 characters long')
      .max(16, 'Password must not exceed 16 characters')
      .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
      .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Password must include at least one special character'),
      
    address: z.string()
      .max(400, 'Address must not exceed 400 characters')
      .optional(),
      
    role: z.enum(['ADMIN', 'NORMAL', 'STORE_OWNER']).optional().default('NORMAL')
  })
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address format'),
    password: z.string().min(1, 'Password is required')
  })
});
