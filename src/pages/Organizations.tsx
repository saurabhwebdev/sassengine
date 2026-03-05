import { useEffect, useState } from "react";
import { useOrgStore } from "../stores/orgStore";
import toast from "react-hot-toast";
import { formatDistanceToNow } from "date-fns";
import { cn } from "../lib/utils";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../components/ui/dialog";
import { SpinnerGap } from "@phosphor-icons/react";

export default function Organizations() {
  const {
    organizations,
    currentOrg,
    setCurrentOrg,
    fetchOrganizations,
    createOrganization,
  } = useOrgStore();
  const [open, setOpen] = useState(false);
  const [newOrgName, setNewOrgName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  const handleCreate = async () => {
    if (!newOrgName.trim()) return;
    setIsCreating(true);
    try {
      await createOrganization(newOrgName);
      toast.success("Organization created!");
      setNewOrgName("");
      setOpen(false);
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to create organization");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Organizations</h1>
          <p className="mt-1 text-[hsl(var(--muted-foreground))]">
            Manage your organizations
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>Create Organization</Button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {organizations.map((m) => (
          <Card
            key={m.org.id}
            className={cn(
              "cursor-pointer p-6 transition-all hover:shadow-md",
              currentOrg?.id === m.org.id
                ? "border-brand-500"
                : "hover:border-brand-400"
            )}
            onClick={() => setCurrentOrg(m.org)}
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <p className="text-lg font-semibold">{m.org.name}</p>
                {currentOrg?.id === m.org.id && (
                  <Badge className="bg-green-600 hover:bg-green-600/80">Active</Badge>
                )}
              </div>
              <div className="flex gap-2">
                <Badge>{m.role}</Badge>
                <Badge variant="secondary">{m.org.plan}</Badge>
              </div>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">
                Joined{" "}
                {formatDistanceToNow(new Date(m.joinedAt), { addSuffix: true })}
              </p>
            </div>
          </Card>
        ))}
      </div>

      {organizations.length === 0 && (
        <div className="py-12 text-center">
          <p className="mb-4 text-[hsl(var(--muted-foreground))]">
            You don't belong to any organizations yet.
          </p>
          <Button onClick={() => setOpen(true)}>
            Create Your First Organization
          </Button>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Organization</DialogTitle>
            <DialogDescription>
              Enter a name for your new organization.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="orgName">Organization Name</Label>
              <Input
                id="orgName"
                placeholder="My Company"
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              />
            </div>
            <Button
              className="w-full"
              onClick={handleCreate}
              disabled={isCreating}
            >
              {isCreating && (
                <SpinnerGap className="mr-2 h-4 w-4 animate-spin" />
              )}
              Create
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
