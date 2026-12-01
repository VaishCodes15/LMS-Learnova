import { CheckCircle2, Clock, FileEdit, XCircle } from "lucide-react";

// Shows the instructor where the course is in the admin review process
const CourseReviewBanner = ({ course }) => {
  if (!course) return null;
  const status = course.reviewStatus || "draft";

  const config = course.isPublished
    ? {
        icon: CheckCircle2,
        tone: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        title: "Live",
        text: "This course was approved by the admin and is visible to students.",
      }
    : status === "pending"
      ? {
          icon: Clock,
          tone: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
          title: "Waiting for admin review",
          text: "The admin is checking your course. You will get an email when it is approved.",
        }
      : status === "rejected"
        ? {
            icon: XCircle,
            tone: "border-destructive/30 bg-destructive/10 text-destructive",
            title: "Changes needed",
            text: "The admin did not approve this course. Fix the points below and resubmit.",
          }
        : {
            icon: FileEdit,
            tone: "border-border bg-muted/60 text-muted-foreground",
            title: "Draft",
            text: "Add lectures with videos, then click “Submit for review”. The admin approves it before it goes live.",
          };

  const Icon = config.icon;
  return (
    <div className={`mb-2 flex gap-3 rounded-xl border p-3.5 text-sm ${config.tone}`}>
      <Icon className="mt-0.5 size-5 shrink-0" />
      <div>
        <p className="font-bold">{config.title}</p>
        <p className="opacity-90">{config.text}</p>
        {status === "rejected" && course.reviewNote && (
          <p className="mt-2 whitespace-pre-line rounded-lg bg-card/70 p-2.5 text-foreground">
            <span className="font-semibold">Admin note: </span>
            {course.reviewNote}
          </p>
        )}
      </div>
    </div>
  );
};

export default CourseReviewBanner;
