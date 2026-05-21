import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireHrOrAdmin } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireHrOrAdmin();

    const employee = await prisma.employee.findUnique({
      where: { id: params.id },
      include: {
        documents: true,
        attendanceRecords: {
          orderBy: { date: "desc" },
          take: 10,
        },
      },
    });

    if (!employee) {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }

    return NextResponse.json(employee);
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch employee" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireHrOrAdmin();

    const body = await req.json();

    const employee = await prisma.employee.update({
      where: { id: params.id },
      data: body,
    });

    await prisma.activityLog.create({
      data: {
        action: "UPDATE",
        entityType: "EMPLOYEE",
        entityId: employee.id,
        details: { updatedFields: Object.keys(body) },
      },
    });

    return NextResponse.json(employee);
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to update employee" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireHrOrAdmin();

    await prisma.employee.delete({
      where: { id: params.id },
    });

    await prisma.activityLog.create({
      data: {
        action: "DELETE",
        entityType: "EMPLOYEE",
        entityId: params.id,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to delete employee" }, { status: 500 });
  }
}
