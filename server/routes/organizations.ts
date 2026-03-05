import { Router, Response } from "express";
import { eq, and } from "drizzle-orm";
import slugify from "slugify";
import crypto from "crypto";
import { db } from "../db";
import {
  organizations,
  orgMembers,
  invitations,
  users,
  roles,
} from "../db/schema";
import { authenticate, AuthRequest } from "../middleware/auth";
import { requireOrg, requireOrgRole, TenantRequest } from "../middleware/tenant";
import { DEFAULT_ROLE_TEMPLATES } from "../lib/permissions";
import { sendEmail } from "../lib/email";
import { createNotification } from "../lib/notifications";

const router = Router();

// Create organization
router.post("/", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });

    const slug = slugify(name, { lower: true, strict: true });

    const [org] = await db
      .insert(organizations)
      .values({ name, slug })
      .returning();

    // Add creator as owner
    await db.insert(orgMembers).values({
      orgId: org.id,
      userId: req.userId!,
      role: "owner",
    });

    // Create default roles
    for (const [, template] of Object.entries(DEFAULT_ROLE_TEMPLATES)) {
      await db.insert(roles).values({
        orgId: org.id,
        name: template.name,
        description: template.description,
        permissions: template.permissions,
      });
    }

    // Notification
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, req.userId!))
      .limit(1);

    await createNotification({
      userId: req.userId!,
      orgId: org.id,
      type: "success",
      title: "Organization Created",
      message: `Your organization "${name}" has been created.`,
      sendEmailNotification: true,
      emailTo: user.email,
      emailName: user.name,
    });

    return res.status(201).json({ organization: org });
  } catch (error) {
    console.error("Create org error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// List user's organizations
router.get("/", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const memberships = await db
      .select({
        org: organizations,
        role: orgMembers.role,
        joinedAt: orgMembers.joinedAt,
      })
      .from(orgMembers)
      .innerJoin(organizations, eq(orgMembers.orgId, organizations.id))
      .where(eq(orgMembers.userId, req.userId!));

    return res.json({ organizations: memberships });
  } catch (error) {
    console.error("List orgs error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Get single organization
router.get(
  "/current",
  authenticate,
  requireOrg,
  requireOrgRole(),
  async (req: TenantRequest, res: Response) => {
    try {
      const [org] = await db
        .select()
        .from(organizations)
        .where(eq(organizations.id, req.orgId!))
        .limit(1);

      if (!org) return res.status(404).json({ error: "Organization not found" });
      return res.json({ organization: org });
    } catch (error) {
      return res.status(500).json({ error: "Internal server error" });
    }
  }
);

// List members
router.get(
  "/members",
  authenticate,
  requireOrg,
  requireOrgRole(),
  async (req: TenantRequest, res: Response) => {
    try {
      const members = await db
        .select({
          id: orgMembers.id,
          role: orgMembers.role,
          joinedAt: orgMembers.joinedAt,
          user: {
            id: users.id,
            name: users.name,
            email: users.email,
            avatarUrl: users.avatarUrl,
          },
        })
        .from(orgMembers)
        .innerJoin(users, eq(orgMembers.userId, users.id))
        .where(eq(orgMembers.orgId, req.orgId!));

      return res.json({ members });
    } catch (error) {
      return res.status(500).json({ error: "Internal server error" });
    }
  }
);

// Invite member
router.post(
  "/invite",
  authenticate,
  requireOrg,
  requireOrgRole("owner", "admin"),
  async (req: TenantRequest, res: Response) => {
    try {
      const { email, role = "member" } = req.body;
      if (!email) return res.status(400).json({ error: "Email is required" });

      const token = crypto.randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      const [invite] = await db
        .insert(invitations)
        .values({
          orgId: req.orgId!,
          email,
          role,
          token,
          invitedBy: req.userId!,
          expiresAt,
        })
        .returning();

      // Get org and inviter info
      const [org] = await db
        .select()
        .from(organizations)
        .where(eq(organizations.id, req.orgId!))
        .limit(1);
      const [inviter] = await db
        .select()
        .from(users)
        .where(eq(users.id, req.userId!))
        .limit(1);

      // Send invite email
      try {
        const appUrl = process.env.VITE_APP_URL || "http://localhost:5173";
        await sendEmail({
          to: email,
          subject: `You've been invited to join ${org.name}`,
          template: "invite",
          data: {
            inviterName: inviter.name,
            orgName: org.name,
            role,
            inviteUrl: `${appUrl}/invite/${token}`,
          },
        });
      } catch (e) {
        console.error("Failed to send invite email:", e);
      }

      return res.status(201).json({ invitation: invite });
    } catch (error) {
      return res.status(500).json({ error: "Internal server error" });
    }
  }
);

// Accept invite
router.post(
  "/invite/:token/accept",
  authenticate,
  async (req: AuthRequest, res: Response) => {
    try {
      const { token } = req.params;

      const [invite] = await db
        .select()
        .from(invitations)
        .where(
          and(
            eq(invitations.token, token),
            eq(invitations.status, "pending")
          )
        )
        .limit(1);

      if (!invite) return res.status(404).json({ error: "Invalid or expired invitation" });
      if (new Date() > invite.expiresAt) {
        await db
          .update(invitations)
          .set({ status: "expired" })
          .where(eq(invitations.id, invite.id));
        return res.status(410).json({ error: "Invitation expired" });
      }

      // Add as member
      await db.insert(orgMembers).values({
        orgId: invite.orgId,
        userId: req.userId!,
        role: invite.role,
      });

      await db
        .update(invitations)
        .set({ status: "accepted" })
        .where(eq(invitations.id, invite.id));

      await createNotification({
        userId: req.userId!,
        orgId: invite.orgId,
        type: "success",
        title: "Welcome to the team!",
        message: "You've successfully joined the organization.",
      });

      return res.json({ message: "Invitation accepted" });
    } catch (error) {
      return res.status(500).json({ error: "Internal server error" });
    }
  }
);

// Remove member
router.delete(
  "/members/:memberId",
  authenticate,
  requireOrg,
  requireOrgRole("owner", "admin"),
  async (req: TenantRequest, res: Response) => {
    try {
      await db
        .delete(orgMembers)
        .where(
          and(
            eq(orgMembers.id, req.params.memberId),
            eq(orgMembers.orgId, req.orgId!)
          )
        );
      return res.json({ message: "Member removed" });
    } catch (error) {
      return res.status(500).json({ error: "Internal server error" });
    }
  }
);

export default router;
