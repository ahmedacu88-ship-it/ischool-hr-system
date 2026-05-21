"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { EmployeeForm } from "@/components/employees/employee-form";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";

export default function EditEmployeePage() {
  const params = useParams();
  const router = useRouter();
  const [employee, setEmployee] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchEmployee();
  }, [params.id]);

  const fetchEmployee = async () => {
    try {
      const res = await fetch(`/api/employees/${params.id}`);
      if (res.ok) {
        const data = await res.json();
        setEmployee(data);
      } else {
        toast.error("Employee not found");
        router.push("/employees");
      }
    } catch (error) {
      toast.error("Failed to load employee");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-school-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/employees">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Edit Employee
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Update employee information
          </p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6"
      >
        {employee && (
          <EmployeeForm
            initialData={employee}
            onSuccess={() => {
              toast.success("Employee updated successfully");
              router.push("/employees");
            }}
            onCancel={() => router.push("/employees")}
          />
        )}
      </motion.div>
    </div>
  );
}
