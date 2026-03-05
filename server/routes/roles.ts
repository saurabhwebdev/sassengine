import { Router, Response } from "express";
import { eq, and } from "drizzle-orm";
import { db } from "../db";
import { roles, userRoles } from "../db/schema";
import { authenticate } from "../middleware/auth";
import { requireOrg, requireOrgRole, TenantRequest } from "../middleware/tenant";

const router = Router();

// List roles for org
router.get(
  "/",
  authenticate,
  requireOrg,
  requireOrgRole(),
  async (req: TenantRequest, res: Response) => {
    try {
      const orgRoles = await db
        .select()
        .from(roles)
        .where(eq(roles.orgId, req.orgId!));
      return res.json({ roles: orgRoles });
    } catch (error) {
      return res.status(500).json({ error: "Internal server error" });
    }
  }
);

// Create role
router.post(
  "/",
  authenticate,
  requireOrg,
  requireOrgRole("owner", "admin"),
  async (req: TenantRequest, res: Response) => {
    try {
      const { name, description, permissions } = req.body;
      if (!name) return res.status(400).json({ error: "Name is required" });

      const [role] = await db
        .insert(roles)
        .values({
          orgId: req.orgId!,
          name,
          description,
          permissions: permissions || [],
        })
        .returning();

      return res.status(201).json({ role });
    } catch (error) {
      return res.status(500).json({ error: "Internal server error" });
    }
  }
);

// Update role
router.put(
  "/:roleId",
  authenticate,
  requireOrg,
  requireOrgRole("owner", "admin"),
  async (req: TenantRequest, res: Response) => {
    try {
      const { name, description, permissions } = req.body;

      const [role] = await db
        .update(roles)
        .set({ name, description, permissions })
        .where(
          and(eq(roles.id, req.params.roleId), eq(roles.orgId, req.orgId!))
        )
        .returning();

      if (!role) return res.status(404).json({ error: "Role not found" });
      return res.json({ role });
    } catch (error) {
      return res.status(500).json({ error: "Internal server error" });
    }
  }
);

// Delete role
router.delete(
  "/:roleId",
  authenticate,
  requireOrg,
  requireOrgRole("owner"),
  async (req: TenantRequest, res: Response) => {
    try {
      await db
        .delete(roles)
        .where(
          and(eq(roles.id, req.params.roleId), eq(roles.orgId, req.orgId!))
        );
      return res.json({ message: "Role deleted" });
    } catch (error) {
      return res.status(500).json({ error: "Internal server error" });
    }
  }
);

// Assign role to user
router.post(
  "/:roleId/assign",
  authenticate,
  requireOrg,
  requireOrgRole("owner", "admin"),
  async (req: TenantRequest, res: Response) => {
    try {
      const { userId } = req.body;
      if (!userId) return res.status(400).json({ error: "userId is required" });

      const [assignment] = await db
        .insert(userRoles)
        .values({
          userId,
          roleId: req.params.roleId,
          orgId: req.orgId!,
        })
        .returning();

      return res.status(201).json({ assignment });
    } catch (error) {
      return res.status(500).json({ error: "Internal server error" });
    }
  }
);

export default router;
