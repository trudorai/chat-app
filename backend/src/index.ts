import { Hono } from "hono";
import { getRequestListener } from "@hono/node-server";
import { Server } from "socket.io";
import { cors } from "hono/cors";
import dotenv from "dotenv";
import { createServer } from "http";
import { authRouter } from "./routes/auth.js";
import { usersRouter } from "./routes/users.js";
import { roomsRouter } from "./routes/rooms.js";
import { messagesRouter } from "./routes/messages.js";
import { setupSocketIO } from "./socket/index.js";

dotenv.config();

const PORT = parseInt(process.env.PORT || "3001", 10);
const CORS_ORIGIN = (process.env.CORS_ORIGIN || "http://localhost:5174,http://localhost:5175,http://localhost:5176").split(",");

const app = new Hono();

// CORS middleware - use Hono's built-in cors
app.use(
  "*",
  cors({
    origin: CORS_ORIGIN,
    credentials: true,
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowHeaders: ["Content-Type", "Authorization"],
  })
);

// Request logging
app.use("*", async (c, next) => {
  console.log(`${c.req.method} ${c.req.url}`);
  await next();
});

// Health check
app.get("/health", (c) => {
  return c.json({ status: "ok" });
});

// Routes
app.route("/api/auth", authRouter);
app.route("/api/users", usersRouter);
app.route("/api/rooms", roomsRouter);
app.route("/api/messages", messagesRouter);

// Create shared HTTP server with Hono's request listener, then attach Socket.io
const httpServer = createServer(getRequestListener(app.fetch));
const io = new Server(httpServer, {
  cors: {
    origin: CORS_ORIGIN,
    credentials: true,
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "Authorization"],
  },
});

// Setup Socket.io handlers
setupSocketIO(io);

// Start listening
httpServer.listen(PORT, () => {
  console.log(`✅ ForgeLink Backend running on http://localhost:${PORT}`);
  console.log(`✅ Socket.io listening on port ${PORT}`);
});

// Handle graceful shutdown
process.on("SIGINT", () => {
  console.log("\n📌 Shutting down gracefully...");
  httpServer.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
});
