import BuyCourseButton from "@/components/BuyCourseButton";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  useEnrollFreeCourseMutation,
  useGetCourseDetailWithStatusQuery,
} from "@/features/api/purchaseApi";
import { authApi } from "@/features/api/authApi";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Infinity as InfinityIcon,
  ListVideo,
  Lock,
  PlayCircle,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import React from "react";
import ReactPlayerImport from "react-player";
import { useNavigate, useParams } from "react-router-dom";
import CourseReviews from "@/components/CourseReviews";
import { StarDisplay } from "@/components/StarRating";

const PlayerComponent =
  typeof ReactPlayerImport === "function"
    ? ReactPlayerImport
    : ReactPlayerImport?.default;

const CourseDetail = () => {
  const params = useParams();
  const courseId = params.courseId;
  const navigate = useNavigate();

  const dispatch = useDispatch();

  const { data, isLoading, isError } =
    useGetCourseDetailWithStatusQuery(courseId);
  const [enrollFreeCourse, { isLoading: isEnrolling }] =
    useEnrollFreeCourseMutation();

  if (isLoading)
    return (
      <div className="mx-auto max-w-7xl space-y-4 px-4 py-10 md:px-6">
        <div className="h-48 animate-pulse rounded-3xl bg-muted" />
        <div className="h-64 animate-pulse rounded-3xl bg-muted" />
      </div>
    );
  if (isError)
    return (
      <div className="py-24 text-center">
        <h1 className="text-xl font-semibold">Course not found</h1>
        <p className="mt-2 text-muted-foreground">
          This course does not exist or is no longer available.
        </p>
      </div>
    );

  const { course, purchased, isFree, enrolled, hasAccess, isCreator, isLoggedIn } =
    data;

  const handleContinueCourse = async () => {
    if (!hasAccess) return;
    // free course but visitor is not logged in -> log in first, then come back
    if (!isLoggedIn) {
      toast.info("Please log in to start this course.");
      navigate("/login", { state: { from: `/course-detail/${courseId}` } });
      return;
    }
    // first time opening a free course -> enroll so it shows in My Learning
    if (isFree && !purchased && !enrolled && !isCreator) {
      try {
        await enrollFreeCourse(courseId).unwrap();
        dispatch(
          authApi.endpoints.loadUser.initiate(undefined, {
            forceRefetch: true,
          }),
        );
      } catch (err) {
        toast.error(err?.data?.message || "Could not start this course.");
        return;
      }
    }
    navigate(`/course-progress/${courseId}`);
  };

  const lectures = course?.lectures || [];

  const previewLecture = lectures.find(
    (lec) => lec?.isPreviewFree && lec?.videoUrl,
  );

  const previewVideoUrl = previewLecture?.videoUrl
    ? previewLecture.videoUrl.replace(/^http:\/\//i, "https://")
    : "";

  const updatedOn = new Date(course?.updatedAt || course?.createdAt).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
  const hasRating = (course?.totalReviews || 0) > 0;

  // the purchase / continue box (used in the sidebar)
  const actionButton = hasAccess ? (
    <Button
      onClick={handleContinueCourse}
      disabled={isEnrolling}
      size="lg"
      className="h-12 w-full rounded-xl text-[15px] font-semibold"
    >
      {isEnrolling ? "Please wait..." : isCreator ? "Preview your course" : purchased || enrolled ? "Continue course" : "Start course"}
    </Button>
  ) : (
    <BuyCourseButton courseId={courseId} />
  );

  return (
    <div className="pb-10">
      {/* ---------- header ---------- */}
      <section className="relative overflow-hidden bg-ink text-white">
        <div aria-hidden className="absolute -right-24 -top-24 size-96 rounded-full bg-teal-500/20 blur-3xl" />
        {/* same 2-column grid as the content below -> header text always stops before the price card */}
        <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-10 md:px-6 lg:grid-cols-[1fr_380px] lg:gap-10 lg:py-14">
          <div className="min-w-0 break-words">
            <nav className="mb-4 flex flex-wrap items-center gap-1 text-sm text-teal-200/80">
              <Link to="/" className="hover:text-white">Home</Link>
              <ChevronRight className="size-4" />
              <Link to={`/course/search?query=${encodeURIComponent(course?.category || "")}`} className="hover:text-white">
                {course?.category}
              </Link>
            </nav>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">
              {course?.courseTitle}
            </h1>
            {course?.subTitle && (
              <p className="mt-3 text-base text-slate-300 md:text-lg">{course.subTitle}</p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
              {hasRating ? (
                <a href="#reviews" className="flex items-center gap-2">
                  <span className="font-bold text-amber-300">
                    {(course?.averageRating || 0).toFixed(1)}
                  </span>
                  <StarDisplay rating={course?.averageRating || 0} size={16} />
                  <span className="text-teal-200 underline-offset-4 hover:underline">
                    ({course?.totalReviews} {course?.totalReviews === 1 ? "rating" : "ratings"})
                  </span>
                </a>
              ) : (
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold">New course</span>
              )}
              <span className="flex items-center gap-1.5 text-slate-300">
                <Users className="size-4" /> {course?.enrolledCount ?? 0} students
              </span>
              {course?.courseLevel && (
                <span className="flex items-center gap-1.5 text-slate-300">
                  <BarChart3 className="size-4" /> {course.courseLevel}
                </span>
              )}
              <span className="flex items-center gap-1.5 text-slate-300">
                <CalendarDays className="size-4" /> Updated {updatedOn}
              </span>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <Avatar className="size-10 ring-2 ring-white/20">
                <AvatarImage src={course?.creator?.photoUrl || undefined} alt={course?.creator?.name} />
                <AvatarFallback className="bg-teal-600 font-bold text-white">
                  {course?.creator?.name?.charAt(0)?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="text-sm">
                <p className="text-slate-400">Created by</p>
                <p className="font-semibold text-white">{course?.creator?.name}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 md:px-6 lg:grid-cols-[1fr_380px] lg:gap-10">
        {/* ---------- sidebar card (shows first on mobile) ---------- */}
        <aside className="lg:order-2 lg:-mt-64">
          <div className="sticky top-20 overflow-hidden rounded-3xl border border-border bg-card shadow-xl shadow-teal-950/5">
            <div className="aspect-video w-full overflow-hidden bg-ink">
              {previewVideoUrl && typeof PlayerComponent === "function" ? (
                <PlayerComponent width="100%" height="100%" url={previewVideoUrl} controls={true} />
              ) : previewVideoUrl ? (
                <video src={previewVideoUrl} controls className="size-full object-contain" />
              ) : course?.courseThumbnail ? (
                <img src={course.courseThumbnail} alt={course.courseTitle} className="size-full object-cover" />
              ) : (
                <div className="grid size-full place-items-center text-sm text-slate-400">No preview available</div>
              )}
            </div>
            <div className="space-y-4 p-5">
              {previewLecture && (
                <p className="text-xs font-medium text-muted-foreground">
                  Free preview: <span className="text-foreground">{previewLecture.lectureTitle}</span>
                </p>
              )}
              <div className="flex items-baseline gap-2">
                {isFree ? (
                  <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">Free</span>
                ) : (
                  <span className="text-3xl font-extrabold">
                    ₹{Number(course?.coursePrice || 0).toLocaleString("en-IN")}
                  </span>
                )}
                {(purchased || enrolled) && (
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">
                    Enrolled
                  </span>
                )}
              </div>
              {actionButton}
              {isFree && !purchased && !enrolled && (
                <p className="text-center text-sm font-medium text-emerald-600 dark:text-emerald-400">
                  Free course · no payment needed
                </p>
              )}
              <Separator />
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                <li className="flex items-center gap-2.5"><ListVideo className="size-4 text-primary" /> {lectures.length} video lectures</li>
                <li className="flex items-center gap-2.5"><InfinityIcon className="size-4 text-primary" /> Full lifetime access</li>
                <li className="flex items-center gap-2.5"><CheckCircle2 className="size-4 text-primary" /> Track your progress</li>
              </ul>
            </div>
          </div>
        </aside>

        {/* ---------- main content ---------- */}
        <div className="min-w-0 space-y-8 lg:order-1 lg:pt-10">
          <section>
            <h2 className="mb-3 text-2xl font-extrabold tracking-tight">About this course</h2>
            <div
              className="prose-sm max-w-none space-y-3 text-[15px] leading-relaxed text-foreground/85 [overflow-wrap:anywhere] [&_a]:text-primary [&_a]:underline [&_img]:h-auto [&_img]:max-w-full [&_li]:ml-5 [&_ol]:list-decimal [&_pre]:overflow-x-auto [&_pre]:whitespace-pre-wrap [&_ul]:list-disc"
              dangerouslySetInnerHTML={{ __html: course.description || "<p>No description yet.</p>" }}
            />
          </section>

          <section className="overflow-hidden rounded-3xl border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="text-lg font-bold">Course content</h2>
              <span className="text-sm text-muted-foreground">{lectures.length} lectures</span>
            </div>
            <ol className="divide-y divide-border">
              {lectures.map((lecture, idx) => {
                const isUnlocked = Boolean(hasAccess) || Boolean(lecture?.isPreviewFree);
                return (
                  <li key={lecture?._id || idx} className="flex items-center gap-3 px-5 py-3.5 text-sm">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
                      {idx + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-medium">{lecture.lectureTitle}</span>
                    {!hasAccess && lecture?.isPreviewFree && (
                      <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
                        Preview
                      </span>
                    )}
                    {isUnlocked ? (
                      <PlayCircle className="size-5 shrink-0 text-primary" />
                    ) : (
                      <Lock className="size-4 shrink-0 text-muted-foreground" />
                    )}
                  </li>
                );
              })}
            </ol>
          </section>

          <CourseReviews
            courseId={courseId}
            purchased={purchased || enrolled}
            creatorId={course?.creator?._id}
          />
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
