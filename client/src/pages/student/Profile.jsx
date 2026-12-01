import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Dialog,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import Course from "./Course";
import { Link } from "react-router-dom";
import ChangePasswordDialog from "@/components/ChangePasswordDialog";
import {
  useLoadUserQuery,
  useUpdateUserMutation,
} from "@/features/api/authApi";
import { toast } from "sonner";

const Profile = () => {
  const [name, setName] = useState("");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [open, setOpen] = useState(false);

  const { data, isLoading, refetch } = useLoadUserQuery();
  const [
    updateUser,
    { data: updateUserData, isLoading: updateUserLoading, error, isError, isSuccess },
  ] = useUpdateUserMutation();

  // User ka existing name input mein pre-fill karein
  useEffect(() => {
    if (data?.user?.name) {
      setName(data.user.name);
    }
  }, [data]);

  useEffect(() => {
    if (isSuccess) {
      refetch();
      setOpen(false);
      toast.success(
        updateUserData?.message || data?.message || "Profile updated."
      );
    }
    if (isError) {
      toast.error(
        error?.data?.message || error?.message || "Failed to update profile."
      );
    }
  }, [error, updateUserData, data, isSuccess, isError, refetch]);

  const onChangeHandler = (e) => {
    const file = e.target.files?.[0];
    if (file) setProfilePhoto(file);
  };

  const updateUserHandler = async () => {
    const formData = new FormData();
    formData.append("name", name.trim() || data?.user?.name || "");
    if (profilePhoto) {
      formData.append("profilePhoto", profilePhoto);
    }
    await updateUser(formData);
  };

  useEffect(() => {
    refetch();
  }, [refetch]);

  if (isLoading)
    return <div className="mx-auto mt-10 h-64 max-w-5xl animate-pulse rounded-3xl bg-muted px-4" />;

  const user = data && data.user;
  const publishedEnrolledCourses = (user?.enrolledCourses || []).filter(
    (course) => course && course.isPublished !== false
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 md:px-6">
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight">My profile</h1>
      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        {/* banner */}
        <div className="h-28 bg-brand-gradient sm:h-36" />
        <div className="flex flex-col items-center gap-5 px-6 pb-6 sm:flex-row sm:items-end">
          <Avatar className="-mt-14 size-28 ring-4 ring-card sm:-mt-16 sm:size-32">
            <AvatarImage src={user?.photoUrl || undefined} alt={user?.name} className="object-cover" />
            <AvatarFallback className="bg-secondary text-3xl font-extrabold text-primary">
              {user?.name?.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 text-center sm:pb-1 sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h2 className="truncate text-2xl font-extrabold">{user?.name}</h2>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold capitalize text-secondary-foreground">
                {user?.role}
              </span>
            </div>
            <p className="mt-1 truncate text-muted-foreground">{user?.email}</p>
            {user?.createdAt && (
              <p className="mt-1 text-xs text-muted-foreground">
                Member since{" "}
                {new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 sm:pb-1">
          <Dialog
            open={open}
            onOpenChange={(isOpen) => {
              setOpen(isOpen);
              if (isOpen && user?.name) {
                setName(user.name);
              }
            }}
          >
            <DialogTrigger asChild>
              <Button size="lg" className="rounded-xl font-semibold">
                Edit Profile
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Profile</DialogTitle>
                <DialogDescription>
                  Make changes to your profile here and click 'Save Changes'
                  when you're done.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <label>Name</label>
                  <Input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name"
                    className="col-span-3"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <label>Profile Picture</label>
                  <Input
                    onChange={onChangeHandler}
                    type="file"
                    accept="image/*"
                    className="col-span-3"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  disabled={updateUserLoading}
                  onClick={updateUserHandler}
                  className="cursor-pointer text-primary-foreground bg-primary"
                >
                  {updateUserLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Please wait
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          {/* change password while logged in */}
          <ChangePasswordDialog />
          </div>
        </div>
      </div>
      <div className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Enrolled courses ({publishedEnrolledCourses.length})</h2>
          <Link to="/my-learning" className="text-sm font-semibold text-primary hover:underline">
            Go to My Learning
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {publishedEnrolledCourses.length === 0 ? (
            <p className="col-span-full rounded-2xl border border-dashed border-border py-10 text-center text-muted-foreground">
              You haven't enrolled in any course yet.
            </p>
          ) : (
            publishedEnrolledCourses.map((course) => (
              <Course course={course} key={course._id} />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;