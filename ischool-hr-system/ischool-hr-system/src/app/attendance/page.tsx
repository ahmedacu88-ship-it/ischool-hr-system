"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  QrCode,
  Download,
  ChevronLeft,
  ChevronRight,
  Users,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { QRScanner } from "@/components/attendance/qr-scanner";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, subMonths, addMonths } from "date-fns";
import { exportToCSV, getStatusColor } from "@/lib/utils";
import toast from "react-hot-toast";

interface AttendanceRecord {
  id: string;
  employeeId: string;
  employee: {
    fullName: string;
    employeeCode: string;
    department: string;
    photoUrl: string | null;
  };
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: string;
  lateMinutes: number | null;
  checkInMethod: string;
}

export default function AttendancePage() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [selectedEmployees, setSelectedEmployees] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<"daily" | "monthly">("daily");

  useEffect(() => {
    fetchAttendance();
  }, [selectedDate]);

  const fetchAttendance = async () => {
    try {
      const dateStr = format(selectedDate, "yyyy-MM-dd");
      const res = await fetch(`/api/attendance?date=${dateStr}`);
      const data = await res.json();
      setAttendance(data);
    } catch (error) {
      toast.error("Failed to load attendance");
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAttendance = async (employeeId: string, status: string) => {
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId,
          date: format(selectedDate, "yyyy-MM-dd"),
          status,
        }),
      });

      if (res.ok) {
        toast.success("Attendance marked");
        fetchAttendance();
      }
    } catch (error) {
      toast.error("Failed to mark attendance");
    }
  };

  const handleSelectAll = () => {
    const allIds = new Set(attendance.map((a) => a.employeeId));
    setSelectedEmployees(allIds);
  };

  const handleBulkMark = async (status: string) => {
    if (selectedEmployees.size === 0) {
      toast.error("No employees selected");
      return;
    }

    try {
      const promises = Array.from(selectedEmployees).map((id) =>
        fetch("/api/attendance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            employeeId: id,
            date: format(selectedDate, "yyyy-MM-dd"),
            status,
          }),
        })
      );

      await Promise.all(promises);
      toast.success(`Marked ${selectedEmployees.size} employees as ${status.toLowerCase()}`);
      setSelectedEmployees(new Set());
      fetchAttendance();
    } catch (error) {
      toast.error("Failed to mark bulk attendance");
    }
  };

  const handleExport = () => {
    const data = attendance.map((record) => ({
      "Employee Code": record.employee.employeeCode,
      "Full Name": record.employee.fullName,
      Department: record.employee.department,
      Date: format(new Date(record.date), "yyyy-MM-dd"),
      Status: record.status,
      "Check In": record.checkIn ? format(new Date(record.checkIn), "HH:mm") : "N/A",
      "Check Out": record.checkOut ? format(new Date(record.checkOut), "HH:mm") : "N/A",
      "Late Minutes": record.lateMinutes || 0,
      Method: record.checkInMethod,
    }));
    exportToCSV(data, `attendance_${format(selectedDate, "yyyy-MM-dd")}`);
    toast.success("Attendance exported");
  };

  const stats = {
    present: attendance.filter((a) => a.status === "PRESENT").length,
    absent: attendance.filter((a) => a.status === "ABSENT").length,
    late: attendance.filter((a) => a.status === "LATE").length,
    excused: attendance.filter((a) => a.status === "EXCUSED").length,
    total: attendance.length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Attendance
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Daily attendance tracking and management
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={handleExport}>
            <Download className="w-4 h-4" />
            Export
          </Button>
          <Button onClick={() => setShowQRScanner(true)}>
            <QrCode className="w-4 h-4" />
            QR Scan
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Present"
          value={stats.present}
          total={stats.total}
          color="emerald"
          icon={CheckCircle}
        />
        <StatCard
          label="Absent"
          value={stats.absent}
          total={stats.total}
          color="red"
          icon={XCircle}
        />
        <StatCard
          label="Late"
          value={stats.late}
          total={stats.total}
          color="amber"
          icon={Clock}
        />
        <StatCard
          label="Excused"
          value={stats.excused}
          total={stats.total}
          color="blue"
          icon={AlertTriangle}
        />
      </div>

      {/* Date Navigation */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setSelectedDate(subMonths(selectedDate, 1))}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="text-center">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              {format(selectedDate, "MMMM yyyy")}
            </h2>
            <p className="text-sm text-gray-500">
              {format(selectedDate, "EEEE, MMMM do")}
            </p>
          </div>
          <button
            onClick={() => setSelectedDate(addMonths(selectedDate, 1))}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1 mt-4">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
              {day}
            </div>
          ))}
          {eachDayOfInterval({
            start: startOfMonth(selectedDate),
            end: endOfMonth(selectedDate),
          }).map((date) => {
            const isSelected = isSameDay(date, selectedDate);
            const isToday = isSameDay(date, new Date());
            return (
              <button
                key={date.toISOString()}
                onClick={() => setSelectedDate(date)}
                className={`p-2 rounded-lg text-sm transition-all ${
                  isSelected
                    ? "bg-school-primary text-white shadow-lg"
                    : isToday
                    ? "bg-school-primary/10 text-school-primary font-semibold"
                    : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
                }`}
              >
                {format(date, "d")}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bulk Actions */}
      <div className="flex items-center gap-3">
        <Button variant="secondary" size="sm" onClick={handleSelectAll}>
          <Users className="w-4 h-4" />
          Select All
        </Button>
        {selectedEmployees.size > 0 && (
          <>
            <Button
              size="sm"
              onClick={() => handleBulkMark("PRESENT")}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              <CheckCircle className="w-4 h-4" />
              Mark Present ({selectedEmployees.size})
            </Button>
            <Button
              size="sm"
              onClick={() => handleBulkMark("ABSENT")}
              className="bg-red-600 hover:bg-red-700"
            >
              <XCircle className="w-4 h-4" />
              Mark Absent
            </Button>
          </>
        )}
      </div>

      {/* Attendance List */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
                <th className="px-4 py-3 w-12">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-school-accent focus:ring-school-accent"
                    onChange={(e) => {
                      if (e.target.checked) {
                        handleSelectAll();
                      } else {
                        setSelectedEmployees(new Set());
                      }
                    }}
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                  Employee
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                  Department
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                  Check In
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                  Check Out
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={7} className="px-4 py-4">
                      <div className="h-10 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : attendance.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center">
                    <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No attendance records for this date</p>
                  </td>
                </tr>
              ) : (
                attendance.map((record) => (
                  <motion.tr
                    key={record.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedEmployees.has(record.employeeId)}
                        onChange={(e) => {
                          const newSet = new Set(selectedEmployees);
                          if (e.target.checked) {
                            newSet.add(record.employeeId);
                          } else {
                            newSet.delete(record.employeeId);
                          }
                          setSelectedEmployees(newSet);
                        }}
                        className="rounded border-gray-300 text-school-accent focus:ring-school-accent"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-school-primary to-school-secondary flex items-center justify-center text-white text-xs font-semibold">
                          {record.employee.fullName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {record.employee.fullName}
                          </p>
                          <p className="text-xs text-gray-500">{record.employee.employeeCode}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="info">{record.employee.department}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          record.status === "PRESENT"
                            ? "success"
                            : record.status === "ABSENT"
                            ? "danger"
                            : record.status === "LATE"
                            ? "warning"
                            : "info"
                        }
                      >
                        {record.status}
                        {record.lateMinutes ? ` (${record.lateMinutes}m)` : ""}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                      {record.checkIn ? format(new Date(record.checkIn), "HH:mm") : "—"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                      {record.checkOut ? format(new Date(record.checkOut), "HH:mm") : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleMarkAttendance(record.employeeId, "PRESENT")}
                          className="p-1.5 rounded-lg hover:bg-emerald-100 text-emerald-600 transition-colors"
                          title="Mark Present"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleMarkAttendance(record.employeeId, "ABSENT")}
                          className="p-1.5 rounded-lg hover:bg-red-100 text-red-600 transition-colors"
                          title="Mark Absent"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleMarkAttendance(record.employeeId, "LATE")}
                          className="p-1.5 rounded-lg hover:bg-amber-100 text-amber-600 transition-colors"
                          title="Mark Late"
                        >
                          <Clock className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Scanner Modal */}
      <Modal
        isOpen={showQRScanner}
        onClose={() => setShowQRScanner(false)}
        title="QR Code Attendance"
        size="md"
      >
        <QRScanner
          onScan={(employeeId) => {
            handleMarkAttendance(employeeId, "PRESENT");
            setShowQRScanner(false);
          }}
          onClose={() => setShowQRScanner(false)}
        />
      </Modal>
    </div>
  );
}

function StatCard({
  label,
  value,
  total,
  color,
  icon: Icon,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
  icon: any;
}) {
  const percentage = total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <div className={`bg-${color}-50 dark:bg-${color}-950/30 rounded-xl p-4 border border-${color}-100 dark:border-${color}-900`}>
      <div className="flex items-center justify-between mb-2">
        <Icon className={`w-5 h-5 text-${color}-600`} />
        <span className={`text-xs font-medium text-${color}-600`}>{percentage}%</span>
      </div>
      <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
      <p className={`text-sm text-${color}-600 dark:text-${color}-400`}>{label}</p>
    </div>
  );
}
