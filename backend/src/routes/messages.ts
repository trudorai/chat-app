import { Hono } from "hono";
import prisma from "../lib/prisma.js";
import { authMiddleware } from "../middleware/auth.js";

export const messagesRouter = new Hono();

// Get messages for a room
messagesRouter.get("/:roomId", authMiddleware, async (c) => {
  const { roomId } = c.req.param();
  const limit = parseInt(c.req.query("limit") || "50");
  const offset = parseInt(c.req.query("offset") || "0");

  const messages = await prisma.message.findMany({
    where: { roomId },
    include: {
      sender: {
        select: {
          id: true,
          name: true,
          email: true,
          avatarUrl: true,
        },
      },
      reactions: {
        include: {
          user: {
            select: { id: true, name: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
    skip: offset,
  });

  return c.json(messages);
});

// Create message (handled via Socket.io, but this is a fallback)
messagesRouter.post("/", authMiddleware, async (c) => {
  const user = c.get("user");
  const { roomId, content, type, metadata } = (await c.req.json()) as {
    roomId: string;
    content: string;
    type?: string;
    metadata?: any;
  };

  const message = await prisma.message.create({
    data: {
      roomId,
      senderId: user.id,
      content,
      type: type || "text",
      metadata,
    },
    include: {
      sender: {
        select: {
          id: true,
          name: true,
          email: true,
          avatarUrl: true,
        },
      },
    },
  });

  return c.json(message);
});

// Add reaction
messagesRouter.post("/:messageId/reactions", authMiddleware, async (c) => {
  const { messageId } = c.req.param();
  const user = c.get("user");
  const { emoji } = (await c.req.json()) as { emoji: string };

  // Check if reaction already exists
  const existing = await prisma.reaction.findUnique({
    where: {
      messageId_userId_emoji: {
        messageId,
        userId: user.id,
        emoji,
      },
    },
  });

  if (existing) {
    // Remove reaction if it already exists
    await prisma.reaction.delete({
      where: { id: existing.id },
    });
    return c.json({ message: "Reaction removed" });
  }

  const reaction = await prisma.reaction.create({
    data: {
      messageId,
      userId: user.id,
      emoji,
    },
  });

  return c.json(reaction);
});
