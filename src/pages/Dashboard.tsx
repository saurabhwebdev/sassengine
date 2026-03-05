import { useAuthStore } from "../stores/authStore";
import { Card, CardContent } from "../components/ui/card";
import { TrendUp, TrendDown } from "@phosphor-icons/react";

const stats = [
  { label: "Total Users", value: "1,284", change: 12.5, type: "increase" as const },
  { label: "Revenue", value: "$24,560", change: 8.2, type: "increase" as const },
  { label: "Active Plans", value: "642", change: -2.1, type: "decrease" as const },
  { label: "Churn Rate", value: "3.2%", change: -1.4, type: "decrease" as const },
];

export default function Dashboard() {
  const { user } = useAuthStore();

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
      <p className="mt-1 text-[hsl(var(--muted-foreground))]">
        Welcome back, {user?.name || "User"}
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card
            key={stat.label}
            className="transition-shadow hover:shadow-md"
          >
            <CardContent className="p-6">
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                {stat.label}
              </p>
              <p className="mt-2 text-2xl font-bold">{stat.value}</p>
              <div className="mt-2 flex items-center gap-1 text-sm">
                {stat.type === "increase" ? (
                  <TrendUp size={16} className="text-green-500" />
                ) : (
                  <TrendDown size={16} className="text-red-500" />
                )}
                <span
                  className={
                    stat.type === "increase" ? "text-green-500" : "text-red-500"
                  }
                >
                  {Math.abs(stat.change)}%
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
