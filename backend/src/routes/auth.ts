import { Hono } from "hono";
import prisma from "../lib/prisma.js";
import {
  hashPassword,
  verifyPassword,
  generateTokens,
  isAllowedEmail,
  validatePassword,
  verifyToken,
} from "../lib/auth.js";
import { authMiddleware } from "../middleware/auth.js";

export const authRouter = new Hono();

interface SignUpRequest {
  email: string;
  password: string;
  name: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface RefreshRequest {
  refreshToken: string;
}

// Sign up
authRouter.post("/signup", async (c) => {
  const { email, password, name } = (await c.req.json()) as SignUpRequest;

  // Validate email domain
  if (!isAllowedEmail(email)) {
    return c.json(
      {
        error: "Email domain not allowed. Please use your corporate email.",
      },
      400
    );
  }

  // Validate password strength
  const passwordValidation = validatePassword(password);
  if (!passwordValidation.valid) {
    return c.json({ error: passwordValidation.message }, 400);
  }

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    return c.json({ error: "User already exists" }, 400);
  }

  // Hash password
  const passwordHash = await hashPassword(password);

  // Create user (first user is superuser)
  const userCount = await prisma.user.count();
  const role = userCount === 0 ? "superuser" : "user";

  const user = await prisma.user.create({
    data: {
      email,
      name,
      passwordHash,
      role,
    },
  });

  // Generate tokens
  const tokens = generateTokens({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  return c.json({
    message: "User created successfully",
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    ...tokens,
  });
});

// Login
authRouter.post("/login", async (c) => {
  const { email, password } = (await c.req.json()) as LoginRequest;

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    return c.json({ error: "Invalid email or password" }, 401);
  }

  const passwordValid = await verifyPassword(password, user.passwordHash);

  if (!passwordValid) {
    return c.json({ error: "Invalid email or password" }, 401);
  }

  // Update lastSeen
  await prisma.user.update({
    where: { id: user.id },
    data: { lastSeen: new Date() },
  });

  // Generate tokens
  const tokens = generateTokens({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  return c.json({
    message: "Logged in successfully",
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
    ...tokens,
  });
});

// Refresh token
authRouter.post("/refresh", async (c) => {
  const { refreshToken } = (await c.req.json()) as RefreshRequest;

  const payload = verifyToken(refreshToken);

  if (!payload) {
    return c.json({ error: "Invalid refresh token" }, 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.id },
  });

  if (!user) {
    return c.json({ error: "User not found" }, 404);
  }

  const tokens = generateTokens({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  return c.json(tokens);
});

// Get current user
authRouter.get("/me", authMiddleware, async (c) => {
  const userPayload = c.get("user");

  const user = await prisma.user.findUnique({
    where: { id: userPayload.id },
  });

  if (!user) {
    return c.json({ error: "User not found" }, 404);
  }

  return c.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    avatarUrl: user.avatarUrl,
    lastSeen: user.lastSeen,
  });
});
