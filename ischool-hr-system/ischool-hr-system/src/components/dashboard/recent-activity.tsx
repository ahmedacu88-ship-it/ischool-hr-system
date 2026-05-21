"use client";

import { motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { UserPlus, Edit, Trash2, FileText, CheckCircle } from "lucide-react";

interface RecentActivityProps {
  logs: any[];
}

const actionIcons: Record<string, any> = {
  CREATE: UserPlus,
  UPDATE: Edit,
  DELETE: Trash2,
  EXPORT: FileText,
  APPROVE: CheckCircle,
};

const actionColors: Record<string, string> = {
  CREATE: "bg-emerald-100 text-emerald-600",
  UPDATE: "bg-blue-100 text-blue-600",
  DELETE: "bg-red-100 text-red-600",
  EXPORT: "bg-purple-100 text-purple-600",
  APPROVE: "bg-green-100 text-green-600",
};

export function RecentActivity({ logs }: RecentActivityProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6"
    >
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Recent Activity
      </h3>
      <div className="space-y-4 max-h-80 overflow-y-auto">
        {logs.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">
            No recent activity
          </p>
        ) : (
          logs.map((log, index) => {
            const Icon = actionIcons[log.action] || FileText;
            const colorClass = actionColors[log.action] || "bg-gray-100 text-gray-600";

            return (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <div className={`p-2 rounded-lg ${colorClass}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 dark:text-white">
                    <span className="font-medium">{log.user?.name || "System"}</span>{" "}
                    {log.action.toLowerCase()}d{" "}
                    <span className="font-medium">{log.entityType.toLowerCase()}</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </motion.div>
  );
}
