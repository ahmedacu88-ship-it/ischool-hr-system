"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, Upload, X } from "lucide-react";
import { employeeSchema, validateEgyptianNationalId } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";

interface EmployeeFormProps {
  onSuccess: () => void;
  onCancel: () => void;
  initialData?: any;
}

export function EmployeeForm({ onSuccess, onCancel, initialData }: EmployeeFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(initialData?.photoUrl || null);
  const [nationalIdInfo, setNationalIdInfo] = useState<{
    dateOfBirth?: Date;
    age?: number;
  } | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(employeeSchema),
    defaultValues: initialData || {},
  });

  const handleNationalIdChange = (value: string) => {
    if (value.length === 14) {
      const result = validateEgyptianNationalId(value);
      if (result.valid && result.dateOfBirth && result.age) {
        setNationalIdInfo({ dateOfBirth: result.dateOfBirth, age: result.age });
        setValue("dateOfBirth", result.dateOfBirth.toISOString().split("T")[0]);
      }
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/employees", {
        method: initialData ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, photoUrl: photoPreview }),
      });

      if (res.ok) {
        onSuccess();
      } else {
        const error = await res.json();
        toast.error(error.message || "Failed to save employee");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const departments = [
    { value: "HOUSEKEEPING", label: "Housekeeping" },
    { value: "DRIVERS", label: "Drivers" },
    { value: "MATRONS", label: "Matrons" },
    { value: "SECURITY", label: "Security" },
  ];

  const maritalStatuses = [
    { value: "SINGLE", label: "Single" },
    { value: "MARRIED", label: "Married" },
    { value: "DIVORCED", label: "Divorced" },
    { value: "WIDOWED", label: "Widowed" },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Photo Upload */}
      <div className="flex justify-center">
        <div className="relative">
          <div className="w-32 h-32 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center overflow-hidden border-4 border-white dark:border-gray-700 shadow-lg">
            {photoPreview ? (
              <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <Camera className="w-8 h-8 text-gray-400" />
            )}
          </div>
          <label className="absolute bottom-0 right-0 w-8 h-8 bg-school-primary rounded-full flex items-center justify-center cursor-pointer shadow-lg hover:bg-school-secondary transition-colors">
            <Upload className="w-4 h-4 text-white" />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoChange}
            />
          </label>
          {photoPreview && (
            <button
              type="button"
              onClick={() => setPhotoPreview(null)}
              className="absolute top-0 right-0 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center shadow-lg"
            >
              <X className="w-3 h-3 text-white" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Full Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Full Name *
          </label>
          <input
            {...register("fullName")}
            className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
            placeholder="Enter full name"
          />
          {errors.fullName && (
            <p className="text-xs text-red-500 mt-1">{errors.fullName.message as string}</p>
          )}
        </div>

        {/* Department */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Department *
          </label>
          <select
            {...register("department")}
            className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
          >
            <option value="">Select Department</option>
            {departments.map((dept) => (
              <option key={dept.value} value={dept.value}>
                {dept.label}
              </option>
            ))}
          </select>
          {errors.department && (
            <p className="text-xs text-red-500 mt-1">{errors.department.message as string}</p>
          )}
        </div>

        {/* Job Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Job Title *
          </label>
          <input
            {...register("jobTitle")}
            className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
            placeholder="Enter job title"
          />
          {errors.jobTitle && (
            <p className="text-xs text-red-500 mt-1">{errors.jobTitle.message as string}</p>
          )}
        </div>

        {/* National ID */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            National ID (14 digits) *
          </label>
          <input
            {...register("nationalId")}
            maxLength={14}
            onChange={(e) => {
              register("nationalId").onChange(e);
              handleNationalIdChange(e.target.value);
            }}
            className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
            placeholder="2xxxxxxxxxxxxx or 3xxxxxxxxxxxxx"
          />
          {errors.nationalId && (
            <p className="text-xs text-red-500 mt-1">{errors.nationalId.message as string}</p>
          )}
          {nationalIdInfo && (
            <p className="text-xs text-emerald-600 mt-1">
              Birth: {nationalIdInfo.dateOfBirth?.toLocaleDateString()} • Age: {nationalIdInfo.age} years
            </p>
          )}
        </div>

        {/* Personal Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Personal Phone (01xxxxxxxxx) *
          </label>
          <input
            {...register("personalPhone")}
            maxLength={11}
            className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
            placeholder="01xxxxxxxxx"
          />
          {errors.personalPhone && (
            <p className="text-xs text-red-500 mt-1">{errors.personalPhone.message as string}</p>
          )}
        </div>

        {/* Work Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Work Phone
          </label>
          <input
            {...register("workPhone")}
            maxLength={11}
            className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
            placeholder="01xxxxxxxxx (optional)"
          />
        </div>

        {/* Address */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Address / Residence *
          </label>
          <textarea
            {...register("address")}
            rows={2}
            className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none resize-none"
            placeholder="Enter full address"
          />
          {errors.address && (
            <p className="text-xs text-red-500 mt-1">{errors.address.message as string}</p>
          )}
        </div>

        {/* Education */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Educational Qualification *
          </label>
          <input
            {...register("education")}
            className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
            placeholder="e.g., Bachelor's Degree"
          />
          {errors.education && (
            <p className="text-xs text-red-500 mt-1">{errors.education.message as string}</p>
          )}
        </div>

        {/* Nationality */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Nationality *
          </label>
          <input
            {...register("nationality")}
            className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
            placeholder="e.g., Egyptian"
          />
          {errors.nationality && (
            <p className="text-xs text-red-500 mt-1">{errors.nationality.message as string}</p>
          )}
        </div>

        {/* Marital Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Marital Status *
          </label>
          <select
            {...register("maritalStatus")}
            className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
          >
            <option value="">Select Status</option>
            {maritalStatuses.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
          {errors.maritalStatus && (
            <p className="text-xs text-red-500 mt-1">{errors.maritalStatus.message as string}</p>
          )}
        </div>

        {/* Hiring Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Hiring Date *
          </label>
          <input
            type="date"
            {...register("hiringDate")}
            className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
          />
          {errors.hiringDate && (
            <p className="text-xs text-red-500 mt-1">{errors.hiringDate.message as string}</p>
          )}
        </div>

        {/* Emergency Contact */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Emergency Contact Name *
          </label>
          <input
            {...register("emergencyContact")}
            className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
            placeholder="Emergency contact name"
          />
          {errors.emergencyContact && (
            <p className="text-xs text-red-500 mt-1">{errors.emergencyContact.message as string}</p>
          )}
        </div>

        {/* Emergency Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Emergency Phone *
          </label>
          <input
            {...register("emergencyPhone")}
            maxLength={11}
            className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
            placeholder="01xxxxxxxxx"
          />
          {errors.emergencyPhone && (
            <p className="text-xs text-red-500 mt-1">{errors.emergencyPhone.message as string}</p>
          )}
        </div>

        {/* Notes */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Notes
          </label>
          <textarea
            {...register("notes")}
            rows={3}
            className="w-full px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none resize-none"
            placeholder="Additional notes (optional)"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {initialData ? "Update Employee" : "Add Employee"}
        </Button>
      </div>
    </form>
  );
}
