import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, differenceInYears } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  if (!date) return "N/A";
  return format(new Date(date), "MMM dd, yyyy");
}

export function formatDateTime(date: Date | string): string {
  if (!date) return "N/A";
  return format(new Date(date), "MMM dd, yyyy HH:mm");
}

export function formatTime(date: Date | string): string {
  if (!date) return "N/A";
  return format(new Date(date), "HH:mm");
}

export function calculateAge(dateOfBirth: Date | string): number {
  return differenceInYears(new Date(), new Date(dateOfBirth));
}

export function generateEmployeeCode(department: string, index: number): string {
  const deptCode = department.substring(0, 3).toUpperCase();
  const year = new Date().getFullYear().toString().slice(-2);
  const seq = String(index).padStart(4, "0");
  return `${deptCode}-${year}-${seq}`;
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function debounce<T extends (...args: any[]) => void>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function exportToCSV(data: any[], filename: string) {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(","),
    ...data.map((row) =>
      headers.map((h) => `"${String(row[h] || "").replace(/"/g, '""')}"`).join(",")
    ),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}_${format(new Date(), "yyyy-MM-dd")}.csv`;
  link.click();
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    ACTIVE: "bg-green-100 text-green-800 border-green-200",
    RESIGNED: "bg-red-100 text-red-800 border-red-200",
    VACATION: "bg-blue-100 text-blue-800 border-blue-200",
    SUSPENDED: "bg-yellow-100 text-yellow-800 border-yellow-200",
    PENDING: "bg-orange-100 text-orange-800 border-orange-200",
    APPROVED: "bg-green-100 text-green-800 border-green-200",
    REJECTED: "bg-red-100 text-red-800 border-red-200",
    PRESENT: "bg-green-100 text-green-800 border-green-200",
    ABSENT: "bg-red-100 text-red-800 border-red-200",
    LATE: "bg-yellow-100 text-yellow-800 border-yellow-200",
    EXCUSED: "bg-blue-100 text-blue-800 border-blue-200",
    ON_LEAVE: "bg-purple-100 text-purple-800 border-purple-200",
  };
  return colors[status] || "bg-gray-100 text-gray-800 border-gray-200";
}

export function getDepartmentColor(dept: string): string {
  const colors: Record<string, string> = {
    HOUSEKEEPING: "bg-emerald-100 text-emerald-800 border-emerald-200",
    DRIVERS: "bg-blue-100 text-blue-800 border-blue-200",
    MATRONS: "bg-purple-100 text-purple-800 border-purple-200",
    SECURITY: "bg-amber-100 text-amber-800 border-amber-200",
  };
  return colors[dept] || "bg-gray-100 text-gray-800 border-gray-200";
}

export function getDepartmentIcon(dept: string): string {
  const icons: Record<string, string> = {
    HOUSEKEEPING: "Sparkles",
    DRIVERS: "Car",
    MATRONS: "Heart",
    SECURITY: "Shield",
  };
  return icons[dept] || "User";
}
