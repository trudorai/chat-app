import prisma from "../src/lib/prisma.js";
import { hashPassword } from "../src/lib/auth.js";

async function main() {
  console.log("Seeding database...");

  // Create or update test users
  const superuser = await prisma.user.upsert({
    where: { email: "admin@localhost" },
    update: {},
    create: {
      email: "admin@localhost",
      name: "Admin User",
      passwordHash: await hashPassword("Admin123!"),
      role: "superuser",
    },
  });

  const roomAdmin = await prisma.user.upsert({
    where: { email: "manager@localhost" },
    update: {},
    create: {
      email: "manager@localhost",
      name: "Manager User",
      passwordHash: await hashPassword("Manager123!"),
      role: "room_admin",
    },
  });

  const regularUser = await prisma.user.upsert({
    where: { email: "user@localhost" },
    update: {},
    create: {
      email: "user@localhost",
      name: "Regular User",
      passwordHash: await hashPassword("User123!"),
      role: "user",
    },
  });

  // Create a general room (or get existing)
  let generalRoom = await prisma.room.findFirst({
    where: { name: "General" },
  });

  if (!generalRoom) {
    generalRoom = await prisma.room.create({
      data: {
        name: "General",
        description: "General discussion room",
        type: "group",
        createdBy: superuser.id,
        members: {
          create: [
            { userId: superuser.id },
            { userId: roomAdmin.id },
            { userId: regularUser.id },
          ],
        },
      },
    });
  }

  console.log("✅ Seed completed!");
  console.log("Test accounts:");
  console.log("  - Admin: admin@localhost / Admin123!");
  console.log("  - Manager: manager@localhost / Manager123!");
  console.log("  - User: user@localhost / User123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
