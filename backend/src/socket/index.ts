import { Server as SocketIOServer } from "socket.io";
import { verifyToken } from "../lib/auth.js";
import prisma from "../lib/prisma.js";

interface SocketUser {
  id: string;
  email: string;
  role: string;
}

export function setupSocketIO(io: SocketIOServer) {
  // Middleware to authenticate socket connections
  io.use(async (socket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const payload = verifyToken(token);
    if (!payload) {
      return next(new Error("Invalid token"));
    }

    (socket as any).user = payload;
    next();
  });

  io.on("connection", (socket) => {
    const user = (socket as any).user as SocketUser;

    console.log(`User ${user.email} connected: ${socket.id}`);

    // User joins a room
    socket.on("join_room", async (roomId: string) => {
      socket.join(roomId);

      // Update user lastSeen
      await prisma.user.update({
        where: { id: user.id },
        data: { lastSeen: new Date() },
      });

      // Broadcast user presence
      io.to(roomId).emit("user_joined", {
        userId: user.id,
        email: user.email,
        name: user.id, // Will be replaced with real name in Phase 2
        timestamp: new Date(),
      });

      console.log(`${user.email} joined room ${roomId}`);
    });

    // Receive message
    socket.on("send_message", async (data: any) => {
      const { roomId, content, type = "text", metadata } = data;

      try {
        // Validate user is member of room
        const roomMember = await prisma.roomMember.findUnique({
          where: {
            roomId_userId: {
              roomId,
              userId: user.id,
            },
          },
        });

        if (!roomMember) {
          socket.emit("error", { message: "Access denied" });
          return;
        }

        // Create message
        const message = await prisma.message.create({
          data: {
            roomId,
            senderId: user.id,
            content,
            type,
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

        // Broadcast to room
        io.to(roomId).emit("new_message", message);

        // Handle mentions
        if (type === "ping" && metadata?.mentions) {
          for (const mentionedId of metadata.mentions) {
            io.to(mentionedId).emit("ping_received", {
              from: user.id,
              roomId,
              messageId: message.id,
              excerpt: content.substring(0, 100),
            });
          }
        }
      } catch (error) {
        console.error("Error sending message:", error);
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    // User leaves room
    socket.on("leave_room", (roomId: string) => {
      socket.leave(roomId);
      io.to(roomId).emit("user_left", {
        userId: user.id,
        timestamp: new Date(),
      });
      console.log(`${user.email} left room ${roomId}`);
    });

    // Disconnect
    socket.on("disconnect", () => {
      console.log(`User ${user.email} disconnected`);
    });
  });
}
