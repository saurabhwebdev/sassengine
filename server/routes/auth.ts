import { Router, Response } from "express";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { users, organizations, orgMembers } from "../db/schema";
import { authenticate, AuthRequest } from "../middleware/auth";
import { sendEmail } from "../lib/email";

// In-memory token stores (use Redis in production)
// In-memory token store (use Redis in production)
const resetTokens = new Map<string, { userId: string; expiresAt: Date }>();

const router = Router();

router.post("/register", async (req, res: Response) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const [user] = await db
      .insert(users)
      .values({ email, password: hashedPassword, name })
      .returning({
        id: users.id,
        email: users.email,
        name: users.name,
        globalRole: users.globalRole,
      });

    // Create a default personal organization for the new user
    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${user.id.slice(0, 8)}`;
    const [defaultOrg] = await db
      .insert(organizations)
      .values({ name: `${name}'s Org`, slug })
      .returning({ id: organizations.id, name: organizations.name });

    await db.insert(orgMembers).values({
      orgId: defaultOrg.id,
      userId: user.id,
      role: "owner",
    });

    const token = jwt.sign(
      { userId: user.id, role: user.globalRole },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Send welcome email (non-blocking)
    sendEmail({
      to: email,
      subject: `Welcome to ${process.env.VITE_APP_NAME || "SaaSEngine"}!`,
      template: "welcome",
      data: { name },
    }).catch((e) => console.error("Welcome email failed:", e));

    return res.status(201).json({ user, token });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/login", async (req, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Update last login
    await db
      .update(users)
      .set({ lastLoginAt: new Date() })
      .where(eq(users.id, user.id));

    const token = jwt.sign(
      { userId: user.id, role: user.globalRole },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const { password: _, ...userWithoutPassword } = user;
    return res.json({ user: userWithoutPassword, token });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/me", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        avatarUrl: users.avatarUrl,
        globalRole: users.globalRole,
        emailVerified: users.emailVerified,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, req.userId!))
      .limit(1);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({ user });
  } catch (error) {
    console.error("Me error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/logout", (_req, res: Response) => {
  res.clearCookie("token");
  return res.json({ message: "Logged out" });
});

// ─── Forgot Password ──────────────────────────────
router.post("/forgot-password", async (req, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const [user] = await db
      .select({ id: users.id, name: users.name })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    // Always return success to prevent email enumeration
    if (!user) {
      return res.json({ message: "If the email exists, a reset link has been sent" });
    }

    const token = crypto.randomBytes(32).toString("hex");
    resetTokens.set(token, {
      userId: user.id,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
    });

    const resetUrl = `${process.env.VITE_APP_URL || "http://localhost:5173"}/reset-password?token=${token}`;

    sendEmail({
      to: email,
      subject: "Reset your password",
      template: "resetPassword",
      data: { name: user.name, resetUrl },
    }).catch((e) => console.error("Reset email failed:", e));

    return res.json({ message: "If the email exists, a reset link has been sent" });
  } catch (error) {
    console.error("Forgot password error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Reset Password ───────────────────────────────
router.post("/reset-password", async (req, res: Response) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ error: "Token and password are required" });
    }

    const entry = resetTokens.get(token);
    if (!entry || entry.expiresAt < new Date()) {
      resetTokens.delete(token);
      return res.status(400).json({ error: "Invalid or expired token" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    await db
      .update(users)
      .set({ password: hashedPassword, updatedAt: new Date() })
      .where(eq(users.id, entry.userId));

    resetTokens.delete(token);
    return res.json({ message: "Password has been reset" });
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
