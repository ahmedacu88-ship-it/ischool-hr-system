"use client";

import { motion } from "framer-motion";
import { Users, UserCheck, UserX, CalendarCheck, TrendingUp, TrendingDown } from "lucide-react";

interface DashboardStatsProps {
  data: {
    totalEmployees: number;
    activeEmployees: number;
    resignedEmployees: number;
    todayAttendance: number;
    totalToday: number;
  };
}

export function DashboardStats({ data }: DashboardStatsProps) {
  const stats = [
    {
      title: "Total Employees",
      value: data.totalEmployees,
      icon: Users,
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-950/30",
      textColor: "text-blue-600 dark:text-blue-400",
      change: "+12%",
      trend: "up",
    },
    {
      title: "Active Employees",
      value: data.activeEmployees,
      icon: UserCheck,
      color: "from-emerald-500 to-emerald-600",
      bgColor: "bg-emerald-50 dark:bg-emerald-950/30",
      textColor: "text-emerald-600 dark:text-emerald-400",
      change: "+5%",
      trend: "up",
    },
    {
      title: "Today's Attendance",
      value: `${data.todayAttendance}/${data.totalToday || data.activeEmployees}`,
      icon: CalendarCheck,
      color: "from-amber-500 to-amber-600",
      bgColor: "bg-amber-50 dark:bg-amber-950/30",
      textColor: "text-amber-600 dark:text-amber-400",
      change: "-2%",
      trend: "down",
    },
    {
      title: "Resigned",
      value: data.resignedEmployees,
      icon: UserX,
      color: "from-red-500 to-red-600",
      bgColor: "bg-red-50 dark:bg-red-950/30",
      textColor: "text-red-600 dark:text-red-400",
      change: "0%",
      trend: "neutral",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                <Icon className={`w-6 h-6 ${stat.textColor}`} />
              </div>
              <div className="flex items-center gap-1 text-xs">
                {stat.trend === "up" && (
                  <TrendingUp className="w-3 h-3 text-emerald-500" />
                )}
                {stat.trend === "down" && (
                  <TrendingDown className="w-3 h-3 text-red-500" />
                )}
                <span
                  className={
                    stat.trend === "up"
                      ? "text-emerald-600"
                      : stat.trend === "down"
                      ? "text-red-600"
                      : "text-gray-500"
                  }
                >
                  {stat.change}
                </span>
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {stat.value}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {stat.title}
              </p>
            </div>
            <div className="mt-4 h-1 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "75%" }}
                transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                className={`h-full bg-gradient-to-r ${stat.color} rounded-full`}
              />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
