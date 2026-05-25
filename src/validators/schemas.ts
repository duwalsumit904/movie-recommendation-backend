import { z } from "zod";

const passwordSchema = z.string()
  .min(8, "password must be at least 8 characters")
  .regex(/[A-Z]/, "password must contain at least one uppercase letter")
  .regex(/[a-z]/, "password must contain at least one lowercase letter")
  .regex(/[0-9]/, "password must contain at least one number")
  .regex(/[!@#$%^&*]/, "password must contain at least one special character (!@#$%^&*)");

export const signupSchema = z.object({
  firstName: z.string().min(3, "first name must be at least 3 characters"),
  lastName: z.string().min(3, "last name must be at least 3 characters"),
  username: z.string().min(3, "username must be at least 3 characters"),
  email: z.string().email("Invalid email"),
  password: passwordSchema,
});

export const loginSchema = z.object({
  username: z.string().min(3, "username is required"),
  password: z.string().min(1, "password required"),
});

export const updateMemberSchema = z.object({
  firstName: z.string().min(3).optional(),
  lastName: z.string().min(3).optional(),
  email: z.string().email().optional(),
});




