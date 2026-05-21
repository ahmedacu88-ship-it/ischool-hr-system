"use client";

import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

interface DepartmentChartProps {
  data: { department: string; _count: { id: number } }[];
}

const COLORS = {
  HOUSEKEEPING: "#10B981",
  DRIVERS: "#3B82F6",
  MATRONS: "#8B5CF6",
  SECURITY: "#F59E0B",
};

const LABELS = {
  HOUSEKEEPING: "Housekeeping",
  DRIVERS: "Drivers",
  MATRONS: "Matrons",
  SECURITY: "Security",
};

export function DepartmentChart({ data }: DepartmentChartProps) {
  const chartData = data.map((item) => ({
    name: LABELS[item.department as keyof typeof LABELS] || item.department,
    value: item._count.id,
    color: COLORS[item.department as keyof typeof COLORS] || "#6B7280",
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6"
    >
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
        Employees by Department
      </h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "#1F2937",
                border: "none",
                borderRadius: "12px",
                color: "#fff",
              }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 gap-3 mt-4">
        {chartData.map((item) => (
          <div key={item.name} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {item.name}: {item.value}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
