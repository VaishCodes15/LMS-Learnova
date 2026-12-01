import { useState } from "react";
import { Link } from "react-router-dom";
import { BookCheck, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetAdminCoursesQuery } from "@/features/api/adminApi";
import StatusTabs from "./StatusTabs";

const TABS = [
  { id: "pending", label: "Waiting for review" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected / taken down" },
];

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

// Course review queue: a course goes live only after the admin approves it
const AdminCourses = () => {
  const [status, setStatus] = useState("pending");
  const { data, isLoading, isError } = useGetAdminCoursesQuery(status, { refetchOnMountOrArgChange: true });
  const courses = data?.courses || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Course reviews</h1>
        <p className="text-muted-foreground">
          Watch the lectures and approve only safe, original content. Oldest requests are shown first.
        </p>
      </div>

      <StatusTabs tabs={TABS} value={status} onChange={setStatus} />

      {isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
      ) : isError ? (
        <p className="text-destructive">Failed to load courses.</p>
      ) : courses.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <BookCheck className="size-10 text-muted-foreground" />
          <p className="mt-3 font-semibold">{status === "pending" ? "No courses waiting for review" : "Nothing here yet"}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {courses.map((course) => (
            <div
              key={course._id}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-40">
                {course.courseThumbnail && (
                  <img src={course.courseThumbnail} alt="" className="size-full object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">{course.category}</p>
                <p className="line-clamp-2 font-bold">{course.courseTitle}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  by {course.creator?.name || "Deleted user"} · {course.lectureCount} lectures ·{" "}
                  {course.isFree ? "Free" : `₹${Number(course.coursePrice || 0).toLocaleString("en-IN")}`}
                  {status !== "pending" && ` · ${course.enrolledCount} students`}
                </p>
                <p className="text-xs text-muted-foreground">
                  {status === "pending" ? `Submitted ${formatDate(course.submittedAt)}` : `Reviewed ${formatDate(course.reviewedAt)}`}
                </p>
                {status === "rejected" && course.reviewNote && (
                  <p className="mt-2 line-clamp-2 text-sm text-destructive">Reason: {course.reviewNote}</p>
                )}
              </div>
              <Button asChild className="shrink-0 rounded-xl" variant={status === "pending" ? "default" : "outline"}>
                <Link to={`/admin-panel/courses/${course._id}`}>
                  <Eye /> {status === "pending" ? "Review" : "Open"}
                </Link>
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminCourses;
