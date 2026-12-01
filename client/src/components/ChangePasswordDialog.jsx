import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useChangePasswordMutation } from "@/features/api/authApi";

const emptyForm = { currentPassword: "", newPassword: "", confirmPassword: "" };

const ChangePasswordDialog = () => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [showPasswords, setShowPasswords] = useState(false);
  const [changePassword, { isLoading }] = useChangePasswordMutation();

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submitHandler = async (e) => {
    e.preventDefault();
    const { currentPassword, newPassword, confirmPassword } = form;
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill all fields.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    if (newPassword === currentPassword) {
      toast.error("New password must be different from the current password.");
      return;
    }
    try {
      const res = await changePassword({ currentPassword, newPassword }).unwrap();
      toast.success(res?.message || "Password changed successfully.");
      setForm(emptyForm);
      setOpen(false);
    } catch (err) {
      toast.error(err?.data?.message || "Failed to change password.");
    }
  };

  const inputType = showPasswords ? "text" : "password";

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        if (!isOpen) setForm(emptyForm);
      }}
    >
      <DialogTrigger asChild>
        <Button size="lg" variant="outline" className="rounded-xl font-semibold">
          Change Password
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change password</DialogTitle>
          <DialogDescription>
            Enter your current password and choose a new one.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submitHandler} className="grid gap-4 py-2">
          <div className="grid gap-1.5">
            <Label htmlFor="currentPassword">Current password</Label>
            <Input id="currentPassword" name="currentPassword" type={inputType}
              value={form.currentPassword} onChange={onChange} autoComplete="current-password" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="newPassword">New password</Label>
            <Input id="newPassword" name="newPassword" type={inputType} value={form.newPassword}
              onChange={onChange} placeholder="At least 6 characters" autoComplete="new-password" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="confirmPassword">Confirm new password</Label>
            <Input id="confirmPassword" name="confirmPassword" type={inputType}
              value={form.confirmPassword} onChange={onChange} autoComplete="new-password" />
          </div>
          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            className="flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground cursor-pointer"
          >
            {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {showPasswords ? "Hide passwords" : "Show passwords"}
          </button>
          <DialogFooter>
            <Button type="submit" disabled={isLoading}
              className="bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait
                </>
              ) : (
                "Update password"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ChangePasswordDialog;
