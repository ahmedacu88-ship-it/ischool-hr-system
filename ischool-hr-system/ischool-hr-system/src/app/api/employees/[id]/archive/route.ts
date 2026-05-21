import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireHrOrAdmin } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireHrOrAdmin();

    const employee = await prisma.employee.update({
      where: { id: params.id },
      data: {
        status: "RESIGNED",
        archivedAt: new Date(),
      },
    });

    await prisma.activityLog.create({
      data: {
        action: "ARCHIVE",
        entityType: "EMPLOYEE",
        entityId: employee.id,
        details: { reason: "Manual archive" },
      },
    });

    return NextResponse.json(employee);
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to archive employee" }, { status: 500 });
  }
}
