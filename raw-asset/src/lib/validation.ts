import { z } from "zod";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address.");

const password = z
  .string()
  .min(8, "Use at least 8 characters.")
  .regex(/[a-z]/, "Include a lowercase letter.")
  .regex(/[A-Z]/, "Include an uppercase letter.")
  .regex(/[0-9]/, "Include a number.");

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name.").max(80),
    email,
    password,
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, {
      error: "Accept the Terms and Privacy Policy to continue.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
  remember: z.boolean().optional(),
});

export const forgotSchema = z.object({ email });

export const resetSchema = z
  .object({
    password,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const verifyEmailSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit code from your email."),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Select a rating.").max(5),
  title: z.string().trim().max(80).optional(),
  body: z.string().trim().min(10, "Write at least 10 characters.").max(2000),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(80),
  company: z.string().trim().max(80).optional().or(z.literal("")),
  jobTitle: z.string().trim().max(80).optional().or(z.literal("")),
  bio: z.string().trim().max(400).optional().or(z.literal("")),
  website: z
    .string()
    .trim()
    .max(120)
    .optional()
    .or(z.literal(""))
    .refine((v) => !v || /^https?:\/\//.test(v), "Enter a valid URL (https://…)."),
  marketingOptIn: z.boolean().optional(),
});

export const emailChangeSchema = z.object({ email });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: password,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match.",
    path: ["confirmPassword"],
  });

export const accountDeletionSchema = z.object({
  confirm: z.literal("DELETE", {
    error: "Type DELETE to confirm.",
  }),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80),
  email,
  subject: z.string().trim().min(3, "Enter a subject.").max(120),
  message: z.string().trim().min(20, "Please add a few more details (20+ characters).").max(4000),
  // Honeypot — must stay empty
  company: z.string().max(0).optional(),
});

export const checkoutSchema = z.object({
  cardNumber: z.string().trim().regex(/^\d{13,19}$/, "Enter a valid card number."),
  cardName: z.string().trim().min(2, "Enter the name on the card.").max(80),
  expiry: z
    .string()
    .trim()
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Use MM/YY."),
  cvc: z.string().trim().regex(/^\d{3,4}$/, "Enter the 3–4 digit CVC."),
  termsAccepted: z.literal(true, {
    error: "Accept the Terms to complete your purchase.",
  }),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
