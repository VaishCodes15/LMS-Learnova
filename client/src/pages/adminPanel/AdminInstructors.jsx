import { useState } from "react";
import { CheckCircle2, ExternalLink, Loader2, MailWarning, UserCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useGetInstructorRequestsQuery, useReviewInstructorMutation } from "@/features/api/adminApi";
import ReasonDialog from "./ReasonDialog";
import StatusTabs from "./StatusTabs";

const TABS = [
  { id: "pending", label: "Waiting" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
];

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

// Instructor verification: a new instructor can create courses only after the admin approves
const AdminInstructors = () => {
  const [status, setStatus] = useState("pending");
  const { data, isLoading, isError } = useGetInstructorRequestsQuery(status, { refetchOnMountOrArgChange: true });
  const [reviewInstructor, { isLoading: saving }] = useReviewInstructorMutation();
  const [rejecting, setRejecting] = useState(null);
  const [approvingId, setApprovingId] = useState(null);

  const instructors = data?.instructors || [];

  const approve = async (user) => {
    setApprovingId(user._id);
    try {
      const res = await reviewInstructor({ userId: user._id, decision: "approve" }).unwrap();
      toast.success(res.message);
    } catch (err) {
      toast.error(err?.data?.message || "Could not approve.");
    } finally {
      setApprovingId(null);
    }
  };

  const reject = async ({ note }) => {
    try {
      const res = await reviewInstructor({ userId: rejecting._id, decision: "reject", note }).unwrap();
      toast.success(res.message);
      setRejecting(null);
    } catch (err) {
      toast.error(err?.data?.message || "Could not reject.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Instructor requests</h1>
        <p className="text-muted-foreground">
          Check who wants to teach. Only approved instructors can create and submit courses.
        </p>
      </div>

      <StatusTabs tabs={TABS} value={status} onChange={setStatus} />

      {isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
      ) : isError ? (
        <p className="text-destructive">Failed to load requests.</p>
      ) : instructors.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <UserCheck className="size-10 text-muted-foreground" />
          <p className="mt-3 font-semibold">
            {status === "pending" ? "No requests waiting" : `No ${status} instructors`}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {instructors.map((user) => {
            const emailPending = !user.isVerified;
            return (
              <div key={user._id} className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <Avatar className="size-11">
                    <AvatarImage src={user.photoUrl || undefined} alt={user.name} />
                    <AvatarFallback className="bg-secondary font-bold text-primary">
                      {user.name?.charAt(0)?.toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{user.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Applied {formatDate(user.instructorApplication?.submittedAt || user.createdAt)} ·{" "}
                      {user.courseCount} {user.courseCount === 1 ? "course" : "courses"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-sm">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Expertise</p>
                  <p className="whitespace-pre-line rounded-xl bg-muted/60 p-3">
                    {user.instructorApplication?.expertise || "Not provided (older account)."}
                  </p>
                  {user.instructorApplication?.portfolioUrl && (
                    <a
                      href={user.instructorApplication.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 break-all font-medium text-primary hover:underline"
                    >
                      <ExternalLink className="size-3.5 shrink-0" /> {user.instructorApplication.portfolioUrl}
                    </a>
                  )}
                  {status === "rejected" && user.instructorReviewNote && (
                    <p className="rounded-xl border-l-4 border-destructive bg-destructive/5 p-3">
                      <span className="font-semibold">Rejected: </span>
                      {user.instructorReviewNote}
                    </p>
                  )}
                </div>

                {status === "pending" && (
                  <div className="mt-auto pt-4">
                    {emailPending && (
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-300">
                        <MailWarning className="size-4" /> Waiting for the user to verify their email.
                      </p>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        className="rounded-xl text-destructive hover:text-destructive"
                        onClick={() => setRejecting(user)}
                        disabled={emailPending}
                      >
                        <XCircle /> Reject
                      </Button>
                      <Button
                        className="rounded-xl"
                        onClick={() => approve(user)}
                        disabled={emailPending || approvingId === user._id}
                      >
                        {approvingId === user._id ? <Loader2 className="animate-spin" /> : <CheckCircle2 />} Approve
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ReasonDialog
        open={Boolean(rejecting)}
        onOpenChange={(open) => !open && setRejecting(null)}
        title={`Reject ${rejecting?.name || "request"}?`}
        description="The user will get an email with your reason and can update their details and apply again."
        confirmText="Reject request"
        notePlaceholder="e.g. Please add details of your teaching experience or a portfolio link."
        loading={saving}
        onConfirm={reject}
      />
    </div>
  );
};

export default AdminInstructors;
