import { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Clock, Loader2, RefreshCw, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLoadUserQuery, useReapplyInstructorMutation } from "@/features/api/authApi";

// Shown instead of the instructor dashboard while the admin has not approved the account
const InstructorStatus = () => {
  const { user } = useSelector((store) => store.auth);
  const { refetch, isFetching } = useLoadUserQuery();
  const [reapply, { isLoading }] = useReapplyInstructorMutation();
  const [form, setForm] = useState({
    expertise: user?.instructorApplication?.expertise || "",
    portfolioUrl: user?.instructorApplication?.portfolioUrl || "",
  });

  const isRejected = user?.instructorStatus === "rejected";

  const submit = async (e) => {
    e.preventDefault();
    if (form.expertise.trim().length < 20) {
      toast.error("Please describe what you will teach (at least 20 characters).");
      return;
    }
    try {
      const res = await reapply(form).unwrap();
      toast.success(res?.message || "Request sent again.");
    } catch (err) {
      toast.error(err?.data?.message || "Could not send your request.");
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <div className="rounded-3xl border border-border bg-card p-6 text-center shadow-sm sm:p-10">
        <span
          className={`mx-auto grid size-16 place-items-center rounded-2xl ${
            isRejected ? "bg-destructive/10 text-destructive" : "bg-spark-soft text-amber-600 dark:text-amber-300"
          }`}
        >
          {isRejected ? <XCircle className="size-8" /> : <Clock className="size-8" />}
        </span>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight">
          {isRejected ? "Your instructor request was not approved" : "Your instructor account is under review"}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-muted-foreground">
          {isRejected
            ? "Please read the admin's note, update your details and apply again."
            : "Our admin checks every new instructor to keep Learnova safe. You will get an email as soon as your account is approved. Meanwhile you can still browse and learn."}
        </p>

        {isRejected && user?.instructorReviewNote && (
          <div className="mx-auto mt-5 max-w-md rounded-xl border-l-4 border-destructive bg-destructive/5 p-4 text-left">
            <p className="text-xs font-bold uppercase tracking-wider text-destructive">Reason from admin</p>
            <p className="mt-1 whitespace-pre-line text-sm">{user.instructorReviewNote}</p>
          </div>
        )}

        {!isRejected && user?.instructorApplication?.expertise && (
          <div className="mx-auto mt-5 max-w-md rounded-xl bg-muted/60 p-4 text-left text-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Your request</p>
            <p className="mt-1 whitespace-pre-line">{user.instructorApplication.expertise}</p>
          </div>
        )}

        {isRejected ? (
          <form onSubmit={submit} className="mx-auto mt-6 max-w-md space-y-3 text-left">
            <div className="space-y-1.5">
              <Label htmlFor="re-expertise">What will you teach? Your experience</Label>
              <textarea
                id="re-expertise"
                rows={4}
                maxLength={500}
                value={form.expertise}
                onChange={(e) => setForm({ ...form, expertise: e.target.value })}
                className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="re-portfolio">LinkedIn / portfolio link (optional)</Label>
              <Input
                id="re-portfolio"
                type="url"
                value={form.portfolioUrl}
                onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                placeholder="https://"
              />
            </div>
            <Button type="submit" size="lg" disabled={isLoading} className="h-11 w-full rounded-xl font-semibold">
              {isLoading ? <Loader2 className="animate-spin" /> : "Apply again"}
            </Button>
          </form>
        ) : (
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Button variant="outline" size="lg" className="rounded-xl" onClick={refetch} disabled={isFetching}>
              <RefreshCw className={isFetching ? "animate-spin" : ""} /> Check status again
            </Button>
            <Button asChild size="lg" className="rounded-xl">
              <Link to="/course/search?query=">Browse courses</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default InstructorStatus;
