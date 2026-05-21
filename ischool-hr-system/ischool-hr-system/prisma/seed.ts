import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@school.edu" },
    update: {},
    create: {
      name: "System Administrator",
      email: "admin@school.edu",
      password: adminPassword,
      role: "ADMIN",
      isApproved: true,
    },
  });

  console.log("✅ Admin user created:", admin.email);

  // Create sample employees
  const sampleEmployees = [
    {
      fullName: "Ahmed Hassan",
      department: "SECURITY",
      jobTitle: "Security Supervisor",
      personalPhone: "01012345678",
      nationalId: "29805010123456",
      address: "123 Main Street, Cairo",
      education: "High School Diploma",
      nationality: "Egyptian",
      maritalStatus: "MARRIED",
      hiringDate: new Date("2022-01-15"),
      emergencyContact: "Fatima Hassan",
      emergencyPhone: "01098765432",
    },
    {
      fullName: "Sara Mohammed",
      department: "HOUSEKEEPING",
      jobTitle: "Head Housekeeper",
      personalPhone: "01023456789",
      nationalId: "29508020123456",
      address: "456 Elm Street, Cairo",
      education: "Bachelor's Degree",
      nationality: "Egyptian",
      maritalStatus: "SINGLE",
      hiringDate: new Date("2021-06-20"),
      emergencyContact: "Omar Mohammed",
      emergencyPhone: "01087654321",
    },
    {
      fullName: "Khaled Ibrahim",
      department: "DRIVERS",
      jobTitle: "School Bus Driver",
      personalPhone: "01034567890",
      nationalId: "28812030123456",
      address: "789 Oak Street, Cairo",
      education: "High School Diploma",
      nationality: "Egyptian",
      maritalStatus: "MARRIED",
      hiringDate: new Date("2023-03-10"),
      emergencyContact: "Nadia Ibrahim",
      emergencyPhone: "01076543210",
    },
    {
      fullName: "Mona Ali",
      department: "MATRONS",
      jobTitle: "Senior Matron",
      personalPhone: "01045678901",
      nationalId: "29203040123456",
      address: "321 Pine Street, Cairo",
      education: "Nursing Diploma",
      nationality: "Egyptian",
      maritalStatus: "MARRIED",
      hiringDate: new Date("2020-09-01"),
      emergencyContact: "Hassan Ali",
      emergencyPhone: "01065432109",
    },
  ];

  for (let i = 0; i < sampleEmployees.length; i++) {
    const emp = sampleEmployees[i];
    const century = emp.nationalId[0] === "2" ? 1900 : 2000;
    const year = century + parseInt(emp.nationalId.substring(1, 3));
    const month = parseInt(emp.nationalId.substring(3, 5)) - 1;
    const day = parseInt(emp.nationalId.substring(5, 7));
    const dateOfBirth = new Date(year, month, day);
    const age = new Date().getFullYear() - year;

    const deptCode = emp.department.substring(0, 3);
    const yearCode = new Date().getFullYear().toString().slice(-2);
    const employeeCode = `${deptCode}-${yearCode}-${String(i + 1).padStart(4, "0")}`;

    await prisma.employee.create({
      data: {
        ...emp,
        employeeCode,
        dateOfBirth,
        age,
        status: "ACTIVE",
      },
    });
  }

  console.log("✅ Sample employees created");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
