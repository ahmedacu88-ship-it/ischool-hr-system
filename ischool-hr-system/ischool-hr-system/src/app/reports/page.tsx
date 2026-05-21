"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Download,
  BarChart3,
  Users,
  Calendar,
  TrendingUp,
  PieChart,
  Printer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { exportToCSV } from "@/lib/utils";
import toast from "react-hot-toast";

interface ReportType {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
  category: string;
}

const reports: ReportType[] = [
  {
    id: "employee-summary",
    title: "Employee Summary Report",
    description: "Complete overview of all employees with contact details and status",
    icon: Users,
    color: "blue",
    category: "Employees",
  },
  {
    id: "attendance-monthly",
    title: "Monthly Attendance Report",
    description: "Detailed attendance statistics for the selected month",
    icon: Calendar,
    color: "emerald",
    category: "Attendance",
  },
  {
    id: "attendance-daily",
    title: "Daily Attendance Report",
    description: "Day-wise attendance breakdown with late arrivals",
    icon: BarChart3,
    color: "amber",
    category: "Attendance",
  },
  {
    id: "department-stats",
    title: "Department Statistics",
    description: "Employee distribution and performance by department",
    icon: PieChart,
    color: "purple",
    category: "Analytics",
  },
  {
    id: "new-hires",
    title: "New Hires Report",
    description: "List of recently hired employees with onboarding status",
    icon: TrendingUp,
    color: "green",
    category: "Employees",
  },
  {
    id: "resigned",
    title: "Resigned Employees Report",
    description: "Archive of resigned employees with reasons",
    icon: FileText,
    color: "red",
    category: "Employees",
  },
];

export default function ReportsPage() {
  const [selectedReport, setSelectedReport] = useState<ReportType | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportData, setReportData] = useState<any[]>([]);
  const [dateRange, setDateRange] = useState({
    start: new Date().toISOString().split("T")[0],
    end: new Date().toISOString().split("T")[0],
  });

  const generateReport = async (report: ReportType) => {
    setIsGenerating(true);
    try {
      const res = await fetch(`/api/reports/${report.id}?start=${dateRange.start}&end=${dateRange.end}`);
      const data = await res.json();
      setReportData(data);
      setSelectedReport(report);
    } catch (error) {
      toast.error("Failed to generate report");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExport = () => {
    if (reportData.length > 0) {
      exportToCSV(reportData, selectedReport?.id || "report");
      toast.success("Report exported successfully");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Reports & Analytics
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Generate and export comprehensive reports
        </p>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Start Date
            </label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              End Date
            </label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-school-accent outline-none"
            />
          </div>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reports.map((report, index) => {
          const Icon = report.icon;
          return (
            <motion.div
              key={report.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => generateReport(report)}
              className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 hover:shadow-lg hover:border-school-accent/30 transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl bg-${report.color}-100 dark:bg-${report.color}-950/30`}>
                  <Icon className={`w-6 h-6 text-${report.color}-600`} />
                </div>
                <Badge variant="default">{report.category}</Badge>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-school-accent transition-colors">
                {report.title}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                {report.description}
              </p>
              <div className="mt-4 flex items-center gap-2 text-sm text-school-accent">
                <FileText className="w-4 h-4" />
                Click to generate
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Report Preview Modal */}
      <Modal
        isOpen={!!selectedReport}
        onClose={() => {
          setSelectedReport(null);
          setReportData([]);
        }}
        title={selectedReport?.title || "Report"}
        size="xl"
      >
        {isGenerating ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-2 border-school-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-end gap-2 no-print">
              <Button variant="secondary" size="sm" onClick={handleExport}>
                <Download className="w-4 h-4" />
                Export CSV
              </Button>
              <Button variant="secondary" size="sm" onClick={handlePrint}>
                <Printer className="w-4 h-4" />
                Print
              </Button>
            </div>

            <div className="overflow-x-auto print-only">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-800">
                    {reportData.length > 0 &&
                      Object.keys(reportData[0]).map((key) => (
                        <th
                          key={key}
                          className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase"
                        >
                          {key.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                        </th>
                      ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  {reportData.map((row, i) => (
                    <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      {Object.values(row).map((value: any, j) => (
                        <td key={j} className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                          {typeof value === "boolean"
                            ? value
                              ? "Yes"
                              : "No"
                            : value instanceof Date
                            ? value.toLocaleDateString()
                            : String(value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {reportData.length === 0 && (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No data available for the selected period</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
