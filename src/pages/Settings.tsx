import { useAuthStore } from "../stores/authStore";
import toast from "react-hot-toast";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent } from "../components/ui/card";
import { Separator } from "../components/ui/separator";

export default function Settings() {
  const { user } = useAuthStore();

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Settings</h1>

      <Card className="mt-6">
        <CardContent className="p-6">
          <p className="font-semibold">Profile</p>
          <div className="mt-4 flex max-w-[400px] flex-col gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" defaultValue={user?.name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" defaultValue={user?.email} readOnly />
            </div>
            <Button
              className="w-fit"
              onClick={() => toast.success("Profile updated!")}
            >
              Save Changes
            </Button>
          </div>

          <Separator className="my-6" />

          <p className="font-semibold">Change Password</p>
          <div className="mt-4 flex max-w-[400px] flex-col gap-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Current Password</Label>
              <Input id="currentPassword" type="password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <Input id="newPassword" type="password" />
            </div>
            <Button
              className="w-fit"
              onClick={() => toast.success("Password updated!")}
            >
              Update Password
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
