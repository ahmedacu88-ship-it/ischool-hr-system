"use client";

import { motion } from "framer-motion";
import { CheckCircle, XCircle, Clock, AlertTriangle } from "lucide-react";

interface AttendanceOverviewProps {
  present: number;
  total: number;
}

export function AttendanceOverview({ present, total }: AttendanceOverviewProps) {
  const absent = total - present;
  const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6"
    >
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
        Today's Attendance
      </h3>

      <div className="flex items-center justify-center mb-6">
        <div className="relative w-32 h-32">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              className="text-gray-100 dark:text-gray-800"
            />
            <motion.circle
              cx="64"
              cy="64"
              r="56"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              strokeLinecap="round"
              className="text-emerald-500"
              initial={{ strokeDasharray: "0 351" }}
              animate={{ strokeDasharray: `${(percentage / 100) * 351} 351` }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-gray-900 dark:text-white">
              {percentage}%
            </span>
            <span className="text-xs text-gray-500">Present</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Present</span>
          </div>
          <span className="text-sm font-semibold text-emerald-600">{present}</span>
        </div>
        <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950/30 rounded-lg">
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-600" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Absent</span>
          </div>
          <span className="text-sm font-semibold text-red-600">{absent}</span>
        </div>
        <div className="flex items-center justify-between p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-600" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Late</span>
          </div>
          <span className="text-sm font-semibold text-amber-600">0</span>
        </div>
      </div>
    </motion.div>
  );
}
