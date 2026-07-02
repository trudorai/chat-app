import { Hono } from "hono";
import prisma from "../lib/prisma.js";
import { authMiddleware, requireRole } from "../middleware/auth.js";

export const roomsRouter = new Hono();

// List all rooms for current user
roomsRouter.get("/", authMiddleware, async (c) => {
  const user = c.get("user");

  const rooms = await prisma.room.findMany({
    where: {
      members: {
        some: {
          userId: user.id,
        },
      },
    },
    include: {
      members: {
        select: { userId: true },
      },
      _count: {
        select: { messages: true },
      },
    },
  });

  return c.json(rooms);
});

// Get room by ID
roomsRouter.get("/:id", authMiddleware, async (c) => {
  const { id } = c.req.param();
  const user = c.get("user");

  const room = await prisma.room.findUnique({
    where: { id },
    include: {
      members: {
        select: { userId: true },
      },
    },
  });

  if (!room) {
    return c.json({ error: "Room not found" }, 404);
  }

  // Check if user is a member
  const isMember = room.members.some((m) => m.userId === user.id);
  if (!isMember && room.type === "group") {
    return c.json({ error: "Access denied" }, 403);
  }

  return c.json(room);
});

// Create room (admin only for group rooms)
roomsRouter.post("/", authMiddleware, requireRole("room_admin", "superuser"), async (c) => {
  const user = c.get("user");
  const { name, description, type, memberIds } = (await c.req.json()) as {
    name: string;
    description?: string;
    type: string;
    memberIds?: string[];
  };

  if (!["group", "sidechat", "dm"].includes(type)) {
    return c.json({ error: "Invalid room type" }, 400);
  }

  const room = await prisma.room.create({
    data: {
      name,
      description,
      type,
      createdBy: user.id,
      members: {
        create: [
          { userId: user.id },
          ...(memberIds || []).map((id) => ({ userId: id })),
        ],
      },
    },
    include: {
      members: true,
    },
  });

  return c.json(room);
});

// Archive room (admin only)
roomsRouter.patch(
  "/:id/archive",
  authMiddleware,
  requireRole("room_admin", "superuser"),
  async (c) => {
    const { id } = c.req.param();

    const room = await prisma.room.update({
      where: { id },
      data: { isArchived: true },
    });

    return c.json(room);
  }
);

// Delete room (superuser only)
roomsRouter.delete(
  "/:id",
  authMiddleware,
  requireRole("superuser"),
  async (c) => {
    const { id } = c.req.param();

    await prisma.room.delete({
      where: { id },
    });

    return c.json({ message: "Room deleted" });
  }
);

// Add user to room
roomsRouter.post("/:id/members", authMiddleware, async (c) => {
  const { id } = c.req.param();
  const user = c.get("user");
  const { userId } = (await c.req.json()) as { userId: string };

  const room = await prisma.room.findUnique({
    where: { id },
  });

  if (!room) {
    return c.json({ error: "Room not found" }, 404);
  }

  // Check if user has permission
  if (user.id !== room.createdBy && user.role !== "superuser") {
    return c.json({ error: "Access denied" }, 403);
  }

  await prisma.roomMember.create({
    data: {
      roomId: id,
      userId,
    },
  });

  return c.json({ message: "User added to room" });
});
