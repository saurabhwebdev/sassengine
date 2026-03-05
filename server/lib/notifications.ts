import { db } from "../db";
import { notifications } from "../db/schema";
import { sendEmail } from "./email";
import { eq, and, desc } from "drizzle-orm";

interface CreateNotificationOptions {
  userId: string;
  orgId?: string;
  type?: "info" | "success" | "warning" | "error";
  title: string;
  message: string;
  actionUrl?: string;
  sendEmailNotification?: boolean;
  emailTo?: string;
  emailName?: string;
}

export async function createNotification(opts: CreateNotificationOptions) {
  const [notification] = await db
    .insert(notifications)
    .values({
      userId: opts.userId,
      orgId: opts.orgId,
      type: opts.type || "info",
      title: opts.title,
      message: opts.message,
      actionUrl: opts.actionUrl,
    })
    .returning();

  // Optionally send email
  if (opts.sendEmailNotification && opts.emailTo) {
    try {
      await sendEmail({
        to: opts.emailTo,
        subject: opts.title,
        template: "notification",
        data: {
          name: opts.emailName || "User",
          title: opts.title,
          message: opts.message,
          actionUrl: opts.actionUrl || "",
        },
      });
    } catch (error) {
      console.error("Failed to send notification email:", error);
    }
  }

  return notification;
}

export async function getUserNotifications(userId: string, limit = 20) {
  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

export async function markNotificationRead(id: string, userId: string) {
  return db
    .update(notifications)
    .set({ isRead: true })
    .where(and(eq(notifications.id, id), eq(notifications.userId, userId)));
}

export async function markAllNotificationsRead(userId: string) {
  return db
    .update(notifications)
    .set({ isRead: true })
    .where(
      and(eq(notifications.userId, userId), eq(notifications.isRead, false))
    );
}
