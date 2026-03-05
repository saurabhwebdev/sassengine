import { Response, NextFunction } from "express";
import { eq, and } from "drizzle-orm";
import { db } from "../db";
import { orgMembers, organizations } from "../db/schema";
import { AuthRequest } from "./auth";

export interface TenantRequest extends AuthRequest {
  orgId?: string;
  orgRole?: string;
}

export function requireOrg(
  req: TenantRequest,
  res: Response,
  next: NextFunction
) {
  const orgId =
    (req.headers["x-org-id"] as string) ||
    req.query.orgId as string;

  if (!orgId) {
    return res.status(400).json({ error: "Organization ID is required (x-org-id header or orgId query)" });
  }

  req.orgId = orgId;
  next();
}

export function requireOrgRole(...allowedRoles: string[]) {
  return async (req: TenantRequest, res: Response, next: NextFunction) => {
    if (!req.orgId || !req.userId) {
      return res.status(400).json({ error: "Org and user context required" });
    }

    try {
      const [membership] = await db
        .select()
        .from(orgMembers)
        .where(
          and(
            eq(orgMembers.orgId, req.orgId),
            eq(orgMembers.userId, req.userId)
          )
        )
        .limit(1);

      if (!membership) {
        return res.status(403).json({ error: "Not a member of this organization" });
      }

      if (allowedRoles.length > 0 && !allowedRoles.includes(membership.role)) {
        return res.status(403).json({ error: "Insufficient organization permissions" });
      }

      req.orgRole = membership.role;
      next();
    } catch (error) {
      console.error("Tenant middleware error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  };
}
