import { z } from "zod";

export const registrationSchema = z
  .object({
    firstName: z
      .string({ message: "First Name is required" })
      .trim()
      .min(2, "First Name must be at least 2 characters"),
    lastName: z
      .string({ message: "Last Name is required" })
      .trim()
      .min(2, "Last Name must be at least 2 characters"),

    email: z
      .string({ message: "email must be a string" })
      .min(1, "email is required")
      .trim()
      .toLowerCase()
      .pipe(z.email({ message: "Please provide a valid email address" })),

    phone: z.string({ message: "Phone is required" }).trim(),
    password: z
      .string()
      .min(8, { message: "Password must be atlease 8 characters" }),
    confirmPassword: z.string({ message: "Please confirm your password" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Password do not match",
    path: ["confirmPassword"],
  })
  .transform(({ confirmPassword, ...cleanUserData }) => cleanUserData);

export const loginSchema = z.object({
  email: z
    .string({ message: "email must be a string" })
    .min(1, "email is required")
    .trim()
    .toLowerCase()
    .pipe(z.email({ message: "Please provide a valid email address" })),
  password: z
    .string()
    .min(8, { message: "Password must be atlease 8 characters" }),
});
