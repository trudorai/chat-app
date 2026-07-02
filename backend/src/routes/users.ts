import { Hono } from "hono";
import prisma from "../lib/prisma.js";
import { authMiddleware, requireRole } from "../middleware/auth.js";

export const usersRouter = new Hono();

// List all users
usersRouter.get("/", authMiddleware, async (c) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      avatarUrl: true,
      lastSeen: true,
      createdAt: true,
    },
  });

  return c.json(users);
});

// Get user by ID
usersRouter.get("/:id", authMiddleware, async (c) => {
  const { id } = c.req.param();

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      avatarUrl: true,
      lastSeen: true,
    },
  });

  if (!user) {
    return c.json({ error: "User not found" }, 404);
  }

  return c.json(user);
});

// Update user role (superuser only)
usersRouter.patch(
  "/:id/role",
  authMiddleware,
  requireRole("superuser"),
  async (c) => {
    const { id } = c.req.param();
    const { role } = (await c.req.json()) as { role: string };

    if (!["user", "room_admin", "superuser"].includes(role)) {
      return c.json({ error: "Invalid role" }, 400);
    }

    const user = await prisma.user.update({
      where: { id },
      data: { role },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    return c.json(user);
  }
);
