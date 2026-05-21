import { Suspense } from "react";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { DashboardStats } from "@/components/dashboard/stats";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { DepartmentChart } from "@/components/dashboard/department-chart";
import { AttendanceOverview } from "@/components/dashboard/attendance-overview";
import { UpcomingEvents } from "@/components/dashboard/upcoming-events";
import { Skeleton } from "@/components/ui/skeleton";

async function getDashboardData() {
  const [
    totalEmployees,
    activeEmployees,
    resignedEmployees,
    todayAttendance,
    departmentStats,
    recentEmployees,
    recentActivity,
    upcomingBirthdays,
  ] = await Promise.all([
    prisma.employee.count(),
    prisma.employee.count({ where: { status: "ACTIVE" } }),
    prisma.employee.count({ where: { status: "RESIGNED" } }),
    prisma.attendance.count({
      where: {
        date: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
          lt: new Date(new Date().setHours(23, 59, 59, 999)),
        },
        status: "PRESENT",
      },
    }),
    prisma.employee.groupBy({
      by: ["department"],
      _count: { id: true },
      where: { status: "ACTIVE" },
    }),
    prisma.employee.findMany({
      where: { status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        fullName: true,
        department: true,
        jobTitle: true,
        photoUrl: true,
        createdAt: true,
      },
    }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        user: { select: { name: true, email: true } },
      },
    }),
    prisma.employee.findMany({
      where: {
        status: "ACTIVE",
        dateOfBirth: {
          gte: new Date(),
          lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      },
      take: 5,
      select: {
        id: true,
        fullName: true,
        dateOfBirth: true,
        department: true,
      },
    }),
  ]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const totalToday = await prisma.attendance.count({
    where: {
      date: {
        gte: today,
        lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
      },
    },
  });

  return {
    totalEmployees,
    activeEmployees,
    resignedEmployees,
    todayAttendance,
    totalToday,
    departmentStats,
    recentEmployees,
    recentActivity,
    upcomingBirthdays,
  };
}

export default async function DashboardPage() {
  await requireAuth();
  const data = await getDashboardData();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Welcome to The International School of Elite Education HR System
          </p>
        </div>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </div>
      </div>

      {/* Stats Cards */}
      <Suspense fallback={<StatsSkeleton />}>
        <DashboardStats data={data} />
      </Suspense>

      {/* Charts & Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Suspense fallback={<Skeleton className="h-96" />}>
          <DepartmentChart data={data.departmentStats} />
        </Suspense>

        <Suspense fallback={<Skeleton className="h-96" />}>
          <AttendanceOverview 
            present={data.todayAttendance} 
            total={data.totalToday || data.activeEmployees}
          />
        </Suspense>

        <Suspense fallback={<Skeleton className="h-96" />}>
          <UpcomingEvents birthdays={data.upcomingBirthdays} />
        </Suspense>
      </div>

      {/* Recent Activity & Employees */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Suspense fallback={<Skeleton className="h-96" />}>
          <RecentActivity logs={data.recentActivity} />
        </Suspense>

        <Suspense fallback={<Skeleton className="h-96" />}>
          <RecentEmployees employees={data.recentEmployees} />
        </Suspense>
      </div>
    </div>
  );
}

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <Skeleton key={i} className="h-32" />
      ))}
    </div>
  );
}

function RecentEmployees({ employees }: { employees: any[] }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Recent Hires
      </h3>
      <div className="space-y-4">
        {employees.map((emp) => (
          <div key={emp.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            <div className="w-10 h-10 rounded-full bg-school-primary/10 flex items-center justify-center text-school-primary font-semibold">
              {emp.fullName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {emp.fullName}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {emp.jobTitle} • {emp.department}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
