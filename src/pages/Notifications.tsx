import { useEffect } from "react";
import { useNotificationStore } from "../stores/notificationStore";
import { formatDistanceToNow } from "date-fns";
import { cn } from "../lib/utils";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Card } from "../components/ui/card";
import { Check } from "@phosphor-icons/react";

const typeColor: Record<string, string> = {
  info: "bg-blue-600 hover:bg-blue-600/80",
  success: "bg-green-600 hover:bg-green-600/80",
  warning: "bg-yellow-600 hover:bg-yellow-600/80",
  error: "bg-red-600 hover:bg-red-600/80",
};

export default function Notifications() {
  const {
    notifications,
    unreadCount,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
  } = useNotificationStore();

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          <p className="mt-1 text-[hsl(var(--muted-foreground))]">
            {unreadCount} unread
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllAsRead}>
            Mark all as read
          </Button>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {notifications.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-[hsl(var(--muted-foreground))]">
              No notifications yet.
            </p>
          </div>
        )}

        {notifications.map((n) => (
          <Card
            key={n.id}
            className={cn(
              "p-4",
              !n.isRead && "border-brand-500"
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Badge className={typeColor[n.type] || ""}>
                  {n.type}
                </Badge>
                <span
                  className={cn(
                    "text-sm",
                    n.isRead ? "font-normal" : "font-semibold"
                  )}
                >
                  {n.title}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[hsl(var(--muted-foreground))]">
                  {formatDistanceToNow(new Date(n.createdAt), {
                    addSuffix: true,
                  })}
                </span>
                {!n.isRead && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => markAsRead(n.id)}
                  >
                    <Check size={14} />
                  </Button>
                )}
              </div>
            </div>
            <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
              {n.message}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
