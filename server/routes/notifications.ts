import { Router, Response } from "express";
import { authenticate, AuthRequest } from "../middleware/auth";
import {
  getUserNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "../lib/notifications";

const router = Router();

// Get user notifications
router.get("/", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const limit = Number(req.query.limit) || 20;
    const items = await getUserNotifications(req.userId!, limit);
    return res.json({ notifications: items });
  } catch (error) {
    console.error("Get notifications error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Mark single notification as read
router.patch("/:id/read", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await markNotificationRead(req.params.id, req.userId!);
    return res.json({ message: "Notification marked as read" });
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Mark all notifications as read
router.patch("/read-all", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await markAllNotificationsRead(req.userId!);
    return res.json({ message: "All notifications marked as read" });
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
