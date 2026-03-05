import { Card, CardContent } from "../components/ui/card";

export default function Analytics() {
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
      <p className="mt-1 text-[hsl(var(--muted-foreground))]">
        Track your key metrics
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardContent className="flex h-[300px] flex-col p-6">
            <p className="font-semibold">Revenue Over Time</p>
            <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
              Chart placeholder - integrate your preferred chart library here
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex h-[300px] flex-col p-6">
            <p className="font-semibold">User Growth</p>
            <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
              Chart placeholder - integrate your preferred chart library here
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
