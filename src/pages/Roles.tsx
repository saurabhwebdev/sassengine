import { useEffect, useState } from "react";
import { useOrgStore } from "../stores/orgStore";
import api from "../lib/api";
import toast from "react-hot-toast";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Checkbox } from "../components/ui/checkbox";
import { Textarea } from "../components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../components/ui/dialog";

const ALL_PERMISSIONS = [
  "org:update", "org:delete", "org:billing",
  "members:view", "members:invite", "members:remove", "members:update_role",
  "roles:view", "roles:create", "roles:update", "roles:delete",
  "users:view", "users:update", "users:delete",
  "analytics:view", "notifications:manage",
];

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  isDefault: boolean;
}

export default function Roles() {
  const { currentOrg } = useOrgStore();
  const [open, setOpen] = useState(false);
  const [roles, setRoles] = useState<Role[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedPerms, setSelectedPerms] = useState<string[]>([]);

  const fetchRoles = async () => {
    if (!currentOrg) return;
    try {
      const { data } = await api.get("/roles", {
        headers: { "x-org-id": currentOrg.id },
      });
      setRoles(data.roles);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, [currentOrg]);

  const handleCreate = async () => {
    if (!name.trim() || !currentOrg) return;
    try {
      await api.post(
        "/roles",
        { name, description, permissions: selectedPerms },
        { headers: { "x-org-id": currentOrg.id } }
      );
      toast.success("Role created!");
      setName("");
      setDescription("");
      setSelectedPerms([]);
      setOpen(false);
      fetchRoles();
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Failed to create role");
    }
  };

  const togglePerm = (perm: string) => {
    setSelectedPerms((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  if (!currentOrg) {
    return (
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Roles</h1>
        <p className="mt-1 text-[hsl(var(--muted-foreground))]">
          Select an organization first.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Roles</h1>
          <p className="mt-1 text-[hsl(var(--muted-foreground))]">
            Manage roles and permissions for {currentOrg.name}
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>Create Role</Button>
      </div>

      <Card className="mt-6 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Role</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Permissions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {roles.map((role) => (
              <TableRow key={role.id}>
                <TableCell>
                  <span className="font-medium">{role.name}</span>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-[hsl(var(--muted-foreground))]">
                    {role.description || "\u2014"}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {(role.permissions as string[]).slice(0, 3).map((p) => (
                      <Badge key={p} variant="secondary" className="text-[10px]">
                        {p}
                      </Badge>
                    ))}
                    {(role.permissions as string[]).length > 3 && (
                      <Badge variant="outline" className="text-[10px]">
                        +{(role.permissions as string[]).length - 3} more
                      </Badge>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Role</DialogTitle>
            <DialogDescription>
              Define a new role with specific permissions.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="roleName">Name</Label>
              <Input
                id="roleName"
                placeholder="e.g. Editor"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="roleDesc">Description</Label>
              <Textarea
                id="roleDesc"
                placeholder="What can this role do?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Permissions</Label>
              <div className="flex flex-wrap gap-3">
                {ALL_PERMISSIONS.map((p) => (
                  <label
                    key={p}
                    className="flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <Checkbox
                      checked={selectedPerms.includes(p)}
                      onCheckedChange={() => togglePerm(p)}
                    />
                    {p}
                  </label>
                ))}
              </div>
            </div>
            <Button className="w-full" onClick={handleCreate}>
              Create Role
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
