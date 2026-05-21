import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireHrOrAdmin } from "@/lib/auth";
import { employeeSchema, validateEgyptianNationalId } from "@/lib/validations";
import { generateEmployeeCode } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const session = await requireHrOrAdmin();

    const { searchParams } = new URL(req.url);
    const department = searchParams.get("department");
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    const where: any = {};

    if (department && department !== "ALL") {
      where.department = department;
    }
    if (status && status !== "ALL") {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { employeeCode: { contains: search, mode: "insensitive" } },
        { nationalId: { contains: search } },
        { personalPhone: { contains: search } },
      ];
    }

    const employees = await prisma.employee.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        employeeCode: true,
        fullName: true,
        department: true,
        jobTitle: true,
        personalPhone: true,
        nationalId: true,
        status: true,
        photoUrl: true,
        age: true,
        hiringDate: true,
      },
    });

    return NextResponse.json(employees);
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to fetch employees" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireHrOrAdmin();

    const body = await req.json();
    const validated = employeeSchema.parse(body);

    // Check for duplicates
    const existingPhone = await prisma.employee.findFirst({
      where: { personalPhone: validated.personalPhone },
    });
    if (existingPhone) {
      return NextResponse.json(
        { error: "Phone number already registered" },
        { status: 400 }
      );
    }

    const existingNationalId = await prisma.employee.findFirst({
      where: { nationalId: validated.nationalId },
    });
    if (existingNationalId) {
      return NextResponse.json(
        { error: "National ID already registered" },
        { status: 400 }
      );
    }

    // Validate and extract from National ID
    const idValidation = validateEgyptianNationalId(validated.nationalId);
    if (!idValidation.valid) {
      return NextResponse.json(
        { error: idValidation.error },
        { status: 400 }
      );
    }

    // Generate employee code
    const count = await prisma.employee.count({
      where: { department: validated.department },
    });
    const employeeCode = generateEmployeeCode(validated.department, count + 1);

    const employee = await prisma.employee.create({
      data: {
        ...validated,
        employeeCode,
        dateOfBirth: idValidation.dateOfBirth!,
        age: idValidation.age!,
        status: "ACTIVE",
        workPhone: validated.workPhone || null,
        notes: validated.notes || null,
        photoUrl: body.photoUrl || null,
      },
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        action: "CREATE",
        entityType: "EMPLOYEE",
        entityId: employee.id,
        details: { employeeCode: employee.employeeCode, name: employee.fullName },
      },
    });

    return NextResponse.json(employee, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: error.message || "Failed to create employee" },
      { status: 500 }
    );
  }
}
