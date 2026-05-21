"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  User,
  Phone,
  MapPin,
  GraduationCap,
  Heart,
  Calendar,
  Shield,
  FileText,
  QrCode,
  Download,
  Printer,
  Edit,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, getStatusColor, getDepartmentColor } from "@/lib/utils";
import { QRCodeSVG } from "qrcode.react";
import toast from "react-hot-toast";

interface EmployeeProfileProps {
  employeeId: string;
}

export function EmployeeProfile({ employeeId }: EmployeeProfileProps) {
  const [employee, setEmployee] = useState<any>(null);
  const [documents, setDocuments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("info");

  useEffect(() => {
    fetchEmployee();
  }, [employeeId]);

  const fetchEmployee = async () => {
    try {
      const [empRes, docRes] = await Promise.all([
        fetch(`/api/employees/${employeeId}`),
        fetch(`/api/employees/${employeeId}/documents`),
      ]);

      if (empRes.ok) {
        setEmployee(await empRes.json());
      }
      if (docRes.ok) {
        setDocuments(await docRes.json());
      }
    } catch (error) {
      toast.error("Failed to load employee data");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-2 border-school-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="text-center py-12">
        <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">Employee not found</p>
      </div>
    );
  }

  const tabs = [
    { id: "info", label: "Information", icon: User },
    { id: "documents", label: "Documents", icon: FileText },
    { id: "qr", label: "QR Code", icon: QrCode },
  ];

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-gray-200 dark:border-gray-800">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-school-primary to-school-secondary flex items-center justify-center text-white text-2xl font-bold overflow-hidden border-4 border-white dark:border-gray-700 shadow-xl">
            {employee.photoUrl ? (
              <img src={employee.photoUrl} alt={employee.fullName} className="w-full h-full object-cover" />
            ) : (
              employee.fullName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()
            )}
          </div>
          <Badge
            variant={employee.status === "ACTIVE" ? "success" : employee.status === "RESIGNED" ? "danger" : "warning"}
            className="absolute -bottom-1 left-1/2 -translate-x-1/2"
          >
            {employee.status}
          </Badge>
        </div>
        <div className="text-center sm:text-left flex-1">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {employee.fullName}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {employee.jobTitle} • {employee.department}
          </p>
          <p className="text-sm text-gray-400 mt-1">{employee.employeeCode}</p>
          <div className="flex items-center gap-2 mt-3 justify-center sm:justify-start">
            <Link href={`/employees/${employee.id}/edit`}>
              <Button variant="secondary" size="sm">
                <Edit className="w-3 h-3" />
                Edit
              </Button>
            </Link>
            <Button variant="secondary" size="sm" onClick={() => window.print()}>
              <Printer className="w-3 h-3" />
              Print ID
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all flex-1 justify-center ${
                activeTab === tab.id
                  ? "bg-white dark:bg-gray-700 text-school-primary shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {activeTab === "info" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoCard icon={User} label="Full Name" value={employee.fullName} />
            <InfoCard icon={Shield} label="National ID" value={employee.nationalId} />
            <InfoCard icon={Calendar} label="Date of Birth" value={formatDate(employee.dateOfBirth)} />
            <InfoCard icon={User} label="Age" value={`${employee.age} years`} />
            <InfoCard icon={Phone} label="Personal Phone" value={employee.personalPhone} />
            <InfoCard icon={Phone} label="Work Phone" value={employee.workPhone || "N/A"} />
            <InfoCard icon={MapPin} label="Address" value={employee.address} />
            <InfoCard icon={GraduationCap} label="Education" value={employee.education} />
            <InfoCard icon={User} label="Nationality" value={employee.nationality} />
            <InfoCard icon={Heart} label="Marital Status" value={employee.maritalStatus} />
            <InfoCard icon={Calendar} label="Hiring Date" value={formatDate(employee.hiringDate)} />
            <InfoCard icon={Phone} label="Emergency Contact" value={`${employee.emergencyContact} (${employee.emergencyPhone})`} />
            {employee.notes && (
              <div className="md:col-span-2 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{employee.notes}</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "documents" && (
          <div className="space-y-4">
            {documents.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No documents uploaded</p>
              </div>
            ) : (
              documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl"
                >
                  <div className="w-10 h-10 bg-school-primary/10 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-school-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {doc.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {doc.type} • {(doc.fileSize / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <a
                    href={doc.fileUrl}
                    download
                    className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                  >
                    <Download className="w-4 h-4 text-gray-600" />
                  </a>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "qr" && (
          <div className="flex flex-col items-center gap-6 py-8">
            <div className="p-6 bg-white rounded-2xl shadow-lg">
              <QRCodeSVG
                value={`${typeof window !== "undefined" ? window.location.origin : ""}/employees/${employee.id}`}
                size={200}
                level="H"
                includeMargin={true}
                imageSettings={{
                  src: "/logo.png",
                  height: 30,
                  width: 30,
                  excavate: true,
                }}
              />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {employee.fullName}
              </p>
              <p className="text-xs text-gray-500">{employee.employeeCode}</p>
            </div>
            <Button
              onClick={() => {
                const canvas = document.querySelector("canvas");
                if (canvas) {
                  const link = document.createElement("a");
                  link.download = `${employee.employeeCode}_qr.png`;
                  link.href = canvas.toDataURL();
                  link.click();
                  toast.success("QR Code downloaded");
                }
              }}
            >
              <Download className="w-4 h-4" />
              Download QR Code
            </Button>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function InfoCard({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
      <div className="p-2 bg-school-primary/10 rounded-lg flex-shrink-0">
        <Icon className="w-4 h-4 text-school-primary" />
      </div>
      <div>
        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          {label}
        </p>
        <p className="text-sm font-medium text-gray-900 dark:text-white mt-0.5">
          {value}
        </p>
      </div>
    </div>
  );
}
