import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ExternalLink, Loader2, PlayCircle, ShieldAlert, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useGetCourseForReviewQuery, useReviewCourseMutation } from "@/features/api/adminApi";
import ReasonDialog from "./ReasonDialog";

const STATUS_TEXT = {
  pending: ["Waiting for review", "bg-amber-500/10 text-amber-700 dark:text-amber-300"],
  approved: ["Live", "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"],
  rejected: ["Rejected / taken down", "bg-destructive/10 text-destructive"],
  draft: ["Draft (not submitted)", "bg-muted text-muted-foreground"],
};

// Admin watches every lecture, then approves (course goes live) or rejects with a reason
const AdminCourseReview = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetCourseForReviewQuery(courseId, { refetchOnMountOrArgChange: true });
  const [reviewCourse, { isLoading: saving }] = useReviewCourseMutation();
  const [activeId, setActiveId] = useState(null);
  const [rejectOpen, setRejectOpen] = useState(false);

  if (isLoading) return <div className="h-96 animate-pulse rounded-2xl bg-muted" />;
  if (isError) return <p className="text-destructive">Course not found.</p>;

  const course = data.course;
  const lectures = course.lectures || [];
  const active = lectures.find((l) => l._id === activeId) || lectures[0];
  const status = course.isPublished ? "approved" : course.reviewStatus || "draft";
  const [statusLabel, statusTone] = STATUS_TEXT[status] || STATUS_TEXT.draft;
  const canApprove = course.reviewStatus === "pending";
  const canReject = course.reviewStatus === "pending" || course.isPublished;

  const approve = async () => {
    try {
      const res = await reviewCourse({ courseId, decision: "approve" }).unwrap();
      toast.success(res.message);
      navigate("/admin-panel/courses");
    } catch (err) {
      toast.error(err?.data?.message || "Could not approve.");
    }
  };

  const reject = async ({ note }) => {
    try {
      const res = await reviewCourse({ courseId, decision: "reject", note }).unwrap();
      toast.success(res.message);
      setRejectOpen(false);
      navigate("/admin-panel/courses");
    } catch (err) {
      toast.error(err?.data?.message || "Could not reject.");
    }
  };

  return (
    <div className="space-y-6">
      <Link to="/admin-panel/courses" className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary">
        <ArrowLeft className="size-4" /> Back to course reviews
      </Link>

      {/* header + decision */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${statusTone}`}>{statusLabel}</span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight">{course.courseTitle}</h1>
          <p className="text-sm text-muted-foreground">
            {course.category} · {course.courseLevel || "No level"} ·{" "}
            {course.isFree ? "Free" : `₹${Number(course.coursePrice || 0).toLocaleString("en-IN")}`} · by{" "}
            <span className="font-semibold text-foreground">{course.creator?.name}</span> ({course.creator?.email})
          </p>
          {course.reviewNote && status === "rejected" && (
            <p className="mt-2 text-sm text-destructive">Last reason: {course.reviewNote}</p>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {course.isPublished && (
            <Button asChild variant="outline" className="rounded-xl">
              <Link to={`/course-detail/${course._id}`} target="_blank">
                <ExternalLink /> Public page
              </Link>
            </Button>
          )}
          {canReject && (
            <Button variant="outline" className="rounded-xl text-destructive hover:text-destructive" onClick={() => setRejectOpen(true)}>
              {course.isPublished ? <ShieldAlert /> : <XCircle />} {course.isPublished ? "Take down" : "Reject"}
            </Button>
          )}
          {canApprove && (
            <Button className="rounded-xl" onClick={approve} disabled={saving}>
              {saving ? <Loader2 className="animate-spin" /> : <CheckCircle2 />} Approve & publish
            </Button>
          )}
        </div>
      </div>

      {canApprove && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
          <p className="font-bold">Review checklist</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            <li>Videos play and match the course title and description.</li>
            <li>No illegal, adult, violent or copyrighted (pirated) content.</li>
            <li>Title, description, category and price are honest and not misleading.</li>
          </ul>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* player */}
        <div className="min-w-0 space-y-4">
          <div className="overflow-hidden rounded-2xl bg-ink shadow">
            {active?.videoUrl ? (
              <video key={active._id} src={active.videoUrl} controls className="aspect-video w-full bg-black" />
            ) : (
              <div className="grid aspect-video place-items-center text-sm text-slate-400">No video for this lecture.</div>
            )}
          </div>
          <p className="font-bold">{active ? active.lectureTitle : "This course has no lectures."}</p>

          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="mb-2 font-bold">Description</h2>
            {course.subTitle && <p className="mb-2 text-sm text-muted-foreground">{course.subTitle}</p>}
            <div
              className="space-y-2 text-sm leading-relaxed text-foreground/85 [overflow-wrap:anywhere] [&_a]:text-primary [&_a]:underline [&_img]:h-auto [&_img]:max-w-full [&_li]:ml-5 [&_ol]:list-decimal [&_pre]:whitespace-pre-wrap [&_ul]:list-disc"
              dangerouslySetInnerHTML={{ __html: course.description || "<p>No description.</p>" }}
            />
          </div>

          {course.creator?.instructorApplication?.expertise && (
            <div className="rounded-2xl border border-border bg-card p-5 text-sm">
              <h2 className="mb-2 font-bold">About the instructor</h2>
              <p className="whitespace-pre-line text-muted-foreground">{course.creator.instructorApplication.expertise}</p>
            </div>
          )}
        </div>

        {/* lecture list */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="border-b border-border px-4 py-3">
              <h2 className="font-bold">Lectures ({lectures.length})</h2>
              <p className="text-xs text-muted-foreground">Click a lecture to watch it.</p>
            </div>
            <ol className="max-h-[60vh] divide-y divide-border overflow-y-auto">
              {lectures.map((lecture, index) => (
                <li key={lecture._id}>
                  <button
                    type="button"
                    onClick={() => setActiveId(lecture._id)}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm ${
                      lecture._id === active?._id ? "bg-secondary" : "hover:bg-muted"
                    }`}
                  >
                    <PlayCircle className="size-5 shrink-0 text-primary" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs text-muted-foreground">
                        Lecture {index + 1}
                        {lecture.isPreviewFree ? " · free preview" : ""}
                      </span>
                      <span className="block truncate font-semibold">{lecture.lectureTitle}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>

      <ReasonDialog
        open={rejectOpen}
        onOpenChange={setRejectOpen}
        title={course.isPublished ? "Take down this course?" : "Reject this course?"}
        description={
          course.isPublished
            ? "The course will be removed from the website. Students who already enrolled keep access. The instructor gets an email with your reason."
            : "The instructor gets an email with your reason and can fix the course and submit again."
        }
        confirmText={course.isPublished ? "Take down course" : "Reject course"}
        notePlaceholder="e.g. Lecture 3 contains copyrighted movie clips. Please remove them."
        loading={saving}
        onConfirm={reject}
      />
    </div>
  );
};

export default AdminCourseReview;
