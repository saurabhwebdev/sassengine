import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuthStore } from "../stores/authStore";
import { useOrgStore } from "../stores/orgStore";
import { useNotificationStore } from "../stores/notificationStore";
import { toggleTheme } from "../lib/theme";
import { formatDistanceToNow } from "date-fns";
import { cn } from "../lib/utils";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Separator } from "./ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
} from "./ui/sheet";
import {
  House,
  ChartBar,
  Buildings,
  Users,
  Shield,
  Bell,
  Gear,
  List,
  Sun,
  Moon,
  SignOut,
  Check,
  Plus,
  CaretDown,
  User,
} from "@phosphor-icons/react";
import type { Icon as PhosphorIcon } from "@phosphor-icons/react";

interface NavItem {
  label: string;
  icon: PhosphorIcon;
  path: string;
}

const navItems: NavItem[] = [
  { label: "Dashboard", icon: House, path: "/dashboard" },
  { label: "Analytics", icon: ChartBar, path: "/analytics" },
  { label: "Organizations", icon: Buildings, path: "/organizations" },
  { label: "Members", icon: Users, path: "/members" },
  { label: "Roles", icon: Shield, path: "/roles" },
  { label: "Notifications", icon: Bell, path: "/notifications" },
  { label: "Settings", icon: Gear, path: "/settings" },
];

function NavLink({
  item,
  isActive,
  onClick,
}: {
  item: NavItem;
  isActive: boolean;
  onClick: () => void;
}) {
  const Icon = item.icon;
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 px-3 py-2 text-sm font-medium whitespace-nowrap rounded-t-md border-b-2 transition-all",
        isActive
          ? "border-brand-500 text-brand-500"
          : "border-transparent text-[hsl(var(--muted-foreground))] hover:text-brand-500 hover:bg-[hsl(var(--accent))]"
      )}
    >
      <Icon size={16} />
      {item.label}
    </button>
  );
}

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const { organizations, currentOrg, setCurrentOrg } = useOrgStore();
  const {
    notifications,
    unreadCount,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
  } = useNotificationStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isDark, setIsDark] = useState(
    document.documentElement.classList.contains("dark")
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleNav = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };

  const handleToggleTheme = () => {
    const next = toggleTheme();
    setIsDark(next === "dark");
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-sm">
      <div className="flex h-[60px] items-center px-6">
        {/* Left: Hamburger (mobile) + Logo */}
        <div className="flex items-center gap-3">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden h-9 w-9"
              >
                <List size={20} />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] p-0">
              <SheetHeader className="p-4 pb-2">
                <SheetTitle className="text-brand-500 font-bold">
                  {import.meta.env.VITE_APP_NAME || "SaaSEngine"}
                </SheetTitle>
                <SheetDescription className="sr-only">Navigation menu</SheetDescription>
              </SheetHeader>

              {/* Org Switcher (mobile) */}
              {organizations.length > 0 && currentOrg && (
                <div className="border-b border-[hsl(var(--border))] px-4 py-3">
                  <p className="mb-1 text-xs font-semibold uppercase text-[hsl(var(--muted-foreground))]">
                    Organization
                  </p>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full justify-between"
                      >
                        {currentOrg.name}
                        <CaretDown size={14} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-[240px]">
                      {organizations.map((m) => (
                        <DropdownMenuItem
                          key={m.org.id}
                          onClick={() => setCurrentOrg(m.org)}
                          className={cn(
                            currentOrg?.id === m.org.id && "bg-[hsl(var(--accent))]"
                          )}
                        >
                          {m.org.name}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}

              <Separator />

              {/* Nav Items */}
              <div className="flex flex-col pt-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    location.pathname === item.path ||
                    (item.path === "/dashboard" && location.pathname === "/");
                  return (
                    <button
                      key={item.path}
                      onClick={() => handleNav(item.path)}
                      className={cn(
                        "flex items-center gap-3 px-6 py-3 text-sm transition-all",
                        isActive
                          ? "bg-[hsl(var(--accent))] font-semibold text-brand-500"
                          : "font-medium text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))] hover:text-brand-500"
                      )}
                    >
                      <Icon size={20} />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </SheetContent>
          </Sheet>

          <span
            className="cursor-pointer text-xl font-bold text-brand-500"
            onClick={() => navigate("/dashboard")}
          >
            {import.meta.env.VITE_APP_NAME || "SaaSEngine"}
          </span>

          {/* Org Switcher (desktop) */}
          {organizations.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="hidden gap-1.5 md:flex"
                >
                  {currentOrg?.name || "Select Org"}
                  <CaretDown size={14} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-[200px]">
                {organizations.map((m) => (
                  <DropdownMenuItem
                    key={m.org.id}
                    onClick={() => setCurrentOrg(m.org)}
                    className={cn(
                      "justify-between",
                      currentOrg?.id === m.org.id && "bg-[hsl(var(--accent))]"
                    )}
                  >
                    <span>{m.org.name}</span>
                    <Badge variant="secondary" className="ml-2 text-[10px]">
                      {m.role}
                    </Badge>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/organizations/new")}>
                  <Plus size={14} className="mr-2" />
                  Create Organization
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Center: Nav Links (desktop) */}
        <div className="ml-8 hidden h-full items-center gap-0 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              item={item}
              isActive={
                location.pathname === item.path ||
                (item.path === "/dashboard" && location.pathname === "/")
              }
              onClick={() => handleNav(item.path)}
            />
          ))}
        </div>

        <div className="flex-1" />

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleToggleTheme}
            className="h-9 w-9"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </Button>

          {/* Notifications */}
          {user && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative h-9 w-9">
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-[350px] p-0">
                <div className="flex items-center justify-between border-b border-[hsl(var(--border))] px-4 py-3">
                  <p className="font-semibold">Notifications</p>
                  {unreadCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={markAllAsRead}
                    >
                      Mark all read
                    </Button>
                  )}
                </div>
                <div className="max-h-[400px] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="p-4 text-center text-sm text-[hsl(var(--muted-foreground))]">
                      No notifications
                    </p>
                  ) : (
                    notifications.slice(0, 10).map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          if (!n.isRead) markAsRead(n.id);
                          if (n.actionUrl) navigate(n.actionUrl);
                        }}
                        className={cn(
                          "w-full border-b border-[hsl(var(--border))] p-3 text-left transition-colors hover:bg-[hsl(var(--accent))]",
                          !n.isRead && "bg-[hsl(var(--accent))]/50"
                        )}
                      >
                        <p
                          className={cn(
                            "text-sm",
                            n.isRead ? "font-normal" : "font-semibold"
                          )}
                        >
                          {n.title}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-[hsl(var(--muted-foreground))]">
                          {n.message}
                        </p>
                        <p className="mt-1 text-xs text-[hsl(var(--muted-foreground))]/70">
                          {formatDistanceToNow(new Date(n.createdAt), {
                            addSuffix: true,
                          })}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </PopoverContent>
            </Popover>
          )}

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.avatarUrl} alt={user.name} />
                    <AvatarFallback className="text-xs">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[200px]">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span className="font-medium">{user.name}</span>
                    <span className="text-xs font-normal text-[hsl(var(--muted-foreground))]">
                      {user.email}
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/dashboard")}>
                  <House size={14} className="mr-2" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/settings")}>
                  <Gear size={14} className="mr-2" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-red-500 focus:text-red-500">
                  <SignOut size={14} className="mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {!user && (
            <Button size="sm" onClick={() => navigate("/login")}>
              Login
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
