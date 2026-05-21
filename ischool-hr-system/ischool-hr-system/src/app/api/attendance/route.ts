import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    await requireAuth();

    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date");
    const month = searchParams.get("month");
    const employeeId = searchParams.get("employeeId");

    if (date) {
      // Get all employees with their attendance for the date
      const targetDate = new Date(date);
      targetDate.setHours(0, 0, 0, 0);
      const nextDate = new Date(targetDate);
      nextDate.setDate(nextDate.getDate() + 1);

      const employees = await prisma.employee.findMany({
        where: { status: "ACTIVE" },
        select: {
          id: true,
          employeeCode: true,
          fullName: true,
          department: true,
          photoUrl: true,
        },
      });

      const attendanceRecords = await prisma.attendance.findMany({
        where: {
          date: {
            gte: targetDate,
            lt: nextDate,
          },
        },
        include: {
          employee: {
            select: {
              fullName: true,
              employeeCode: true,
              department: true,
              photoUrl: true,
            },
          },
        },
      });

      // Merge employees with attendance
      const merged = employees.map((emp) => {
        const record = attendanceRecords.find((a) => a.employeeId === emp.id);
        return {
          id: record?.id || `temp-${emp.id}`,
          employeeId: emp.id,
          employee: emp,
          date: date,
          checkIn: record?.checkIn || null,
          checkOut: record?.checkOut || null,
          status: record?.status || "ABSENT",
          lateMinutes: record?.lateMinutes || null,
          checkInMethod: record?.checkInMethod || "MANUAL",
        };
      });

      return NextResponse.json(merged);
    }

    if (month) {
      const [year, monthNum] = month.split("-").map(Number);
      const startDate = new Date(year, monthNum - 1, 1);
      const endDate = new Date(year, monthNum, 0);

      const records = await prisma.attendance.findMany({
        where: {
          date: {
            gte: startDate,
            lte: endDate,
          },
          ...(employeeId && { employeeId }),
        },
        include: {
          employee: {
            select: {
              fullName: true,
              employeeCode: true,
              department: true,
            },
          },
        },
        orderBy: { date: "desc" },
      });

      return NextResponse.json(records);
    }

    return NextResponse.json({ error: "Date or month parameter required" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch attendance" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await req.json();

    const { employeeId, date, status, checkIn, checkOut, notes } = body;

    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    // Calculate late minutes if check-in provided
    let lateMinutes = null;
    if (checkIn && status === "LATE") {
      const checkInTime = new Date(checkIn);
      const startTime = new Date(targetDate);
      startTime.setHours(9, 0, 0, 0);
      lateMinutes = Math.max(0, Math.floor((checkInTime.getTime() - startTime.getTime()) / 60000));
    }

    const attendance = await prisma.attendance.upsert({
      where: {
        employeeId_date: {
          employeeId,
          date: targetDate,
        },
      },
      update: {
        status,
        checkIn: checkIn ? new Date(checkIn) : null,
        checkOut: checkOut ? new Date(checkOut) : null,
        notes,
        lateMinutes,
      },
      create: {
        employeeId,
        date: targetDate,
        status,
        checkIn: checkIn ? new Date(checkIn) : null,
        checkOut: checkOut ? new Date(checkOut) : null,
        notes,
        lateMinutes,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId: session.id,
        action: "UPDATE",
        entityType: "ATTENDANCE",
        entityId: attendance.id,
        details: { status, date },
      },
    });

    return NextResponse.json(attendance);
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to mark attendance" }, { status: 500 });
  }
}
