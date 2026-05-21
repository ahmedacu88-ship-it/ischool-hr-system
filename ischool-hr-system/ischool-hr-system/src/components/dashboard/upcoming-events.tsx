"use client";

import { motion } from "framer-motion";
import { format } from "date-fns";
import { Cake, Calendar, Bell } from "lucide-react";

interface UpcomingEventsProps {
  birthdays: any[];
}

export function UpcomingEvents({ birthdays }: UpcomingEventsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6"
    >
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Upcoming Events
      </h3>

      <div className="space-y-4">
        {birthdays.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">
            No upcoming birthdays
          </p>
        ) : (
          birthdays.map((employee, index) => (
            <motion.div
              key={employee.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-3 p-3 bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-950/30 dark:to-purple-950/30 rounded-xl"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
                <Cake className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {employee.fullName}&apos;s Birthday
                </p>
                <p className="text-xs text-gray-500">
                  {format(new Date(employee.dateOfBirth), "MMM dd")} • {employee.department}
                </p>
              </div>
              <Bell className="w-4 h-4 text-pink-500" />
            </motion.div>
          ))
        )}

        <div className="p-3 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                Contract Review
              </p>
              <p className="text-xs text-gray-500">
                3 contracts expiring this month
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
