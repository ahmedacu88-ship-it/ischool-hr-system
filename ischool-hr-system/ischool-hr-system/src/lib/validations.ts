import { z } from "zod";
import { Department, MaritalStatus, EmployeeStatus, DocumentType, LeaveType } from "@prisma/client";

// Egyptian National ID validation and extraction
export function validateEgyptianNationalId(nationalId: string): {
  valid: boolean;
  dateOfBirth?: Date;
  age?: number;
  error?: string;
} {
  if (!/^\d{14}$/.test(nationalId)) {
    return { valid: false, error: "National ID must be exactly 14 digits" };
  }

  const century = nationalId[0] === "2" ? 1900 : nationalId[0] === "3" ? 2000 : null;
  if (!century) {
    return { valid: false, error: "First digit must be 2 (1900s) or 3 (2000s)" };
  }

  const year = century + parseInt(nationalId.substring(1, 3));
  const month = parseInt(nationalId.substring(3, 5));
  const day = parseInt(nationalId.substring(5, 7));

  if (month < 1 || month > 12) {
    return { valid: false, error: "Invalid month in National ID" };
  }
  if (day < 1 || day > 31) {
    return { valid: false, error: "Invalid day in National ID" };
  }

  const dateOfBirth = new Date(year, month - 1, day);
  const today = new Date();
  let age = today.getFullYear() - year;
  const monthDiff = today.getMonth() - (month - 1);
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
    age--;
  }

  return { valid: true, dateOfBirth, age };
}

// Phone validation
export const phoneSchema = z
  .string()
  .regex(/^01\d{9}$/, "Phone number must be 11 digits starting with 01");

// Employee schemas
export const employeeSchema = z.object({
  fullName: z.string().min(2, "Full name is required").max(100),
  department: z.nativeEnum(Department),
  jobTitle: z.string().min(1, "Job title is required").max(100),
  personalPhone: phoneSchema,
  workPhone: z.string().regex(/^01\d{9}$/, "Work phone must be 11 digits starting with 01").optional().or(z.literal("")),
  nationalId: z.string().regex(/^\d{14}$/, "National ID must be exactly 14 digits"),
  address: z.string().min(5, "Address is required").max(300),
  education: z.string().min(1, "Education is required").max(200),
  nationality: z.string().min(1, "Nationality is required").max(50),
  maritalStatus: z.nativeEnum(MaritalStatus),
  hiringDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
  emergencyContact: z.string().min(2, "Emergency contact name is required").max(100),
  emergencyPhone: phoneSchema,
  notes: z.string().max(1000).optional(),
  photoUrl: z.string().optional(),
});

export const employeeUpdateSchema = employeeSchema.partial().extend({
  status: z.nativeEnum(EmployeeStatus).optional(),
});

// Document schema
export const documentSchema = z.object({
  name: z.string().min(1, "Document name is required").max(200),
  type: z.nativeEnum(DocumentType),
});

// Leave request schema
export const leaveRequestSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
  type: z.nativeEnum(LeaveType),
  reason: z.string().min(5, "Reason is required").max(500),
});

// Attendance schema
export const attendanceSchema = z.object({
  employeeId: z.string().min(1, "Employee is required"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
  status: z.enum(["PRESENT", "ABSENT", "LATE", "EXCUSED", "ON_LEAVE"]),
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  notes: z.string().max(500).optional(),
});

// User schemas
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name is required").max(100),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const userUpdateSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  role: z.enum(["ADMIN", "HR_STAFF", "VIEWER", "PENDING"]).optional(),
  isApproved: z.boolean().optional(),
});

// Search schema
export const searchSchema = z.object({
  query: z.string().min(1).max(100),
  department: z.nativeEnum(Department).optional(),
  status: z.nativeEnum(EmployeeStatus).optional(),
});

// System settings schema
export const systemSettingsSchema = z.object({
  schoolName: z.string().min(1).max(200),
  logoUrl: z.string().optional(),
  theme: z.enum(["light", "dark", "system"]),
  language: z.enum(["en", "ar"]),
  autoBackup: z.boolean(),
  backupFrequency: z.enum(["daily", "weekly", "monthly"]),
  notificationEmail: z.string().email().optional(),
});

export type EmployeeFormData = z.infer<typeof employeeSchema>;
export type EmployeeUpdateData = z.infer<typeof employeeUpdateSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type LeaveRequestFormData = z.infer<typeof leaveRequestSchema>;
export type AttendanceFormData = z.infer<typeof attendanceSchema>;
export type SystemSettingsFormData = z.infer<typeof systemSettingsSchema>;
