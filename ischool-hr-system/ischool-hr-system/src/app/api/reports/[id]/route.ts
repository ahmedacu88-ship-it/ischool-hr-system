import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth();

    const { searchParams } = new URL(req.url);
    const start = searchParams.get("start");
    const end = searchParams.get("end");

    const startDate = start ? new Date(start) : new Date();
    const endDate = end ? new Date(end) : new Date();
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(23, 59, 59, 999);

    switch (params.id) {
      case "employee-summary": {
        const employees = await prisma.employee.findMany({
          orderBy: { createdAt: "desc" },
          select: {
            employeeCode: true,
            fullName: true,
            department: true,
            jobTitle: true,
            personalPhone: true,
            nationalId: true,
            status: true,
            age: true,
            hiringDate: true,
            dateOfBirth: true,
          },
        });
        return NextResponse.json(employees);
      }

      case "attendance-monthly": {
        const records = await prisma.attendance.findMany({
          where: {
            date: { gte: startDate, lte: endDate },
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

      case "attendance-daily": {
        const records = await prisma.attendance.findMany({
          where: {
            date: { gte: startDate, lte: endDate },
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

      case "department-stats": {
        const stats = await prisma.employee.groupBy({
          by: ["department"],
          _count: { id: true },
          _avg: { age: true },
          where: { status: "ACTIVE" },
        });
        return NextResponse.json(stats);
      }

      case "new-hires": {
        const hires = await prisma.employee.findMany({
          where: {
            hiringDate: { gte: startDate, lte: endDate },
          },
          orderBy: { hiringDate: "desc" },
          select: {
            employeeCode: true,
            fullName: true,
            department: true,
            jobTitle: true,
            hiringDate: true,
            status: true,
          },
        });
        return NextResponse.json(hires);
      }

      case "resigned": {
        const resigned = await prisma.employee.findMany({
          where: {
            status: "RESIGNED",
            archivedAt: { gte: startDate, lte: endDate },
          },
          orderBy: { archivedAt: "desc" },
          select: {
            employeeCode: true,
            fullName: true,
            department: true,
            jobTitle: true,
            archivedAt: true,
            archiveReason: true,
          },
        });
        return NextResponse.json(resigned);
      }

      default:
        return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 });
  }
}
