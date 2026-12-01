import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StarDisplay } from "@/components/StarRating";
import { Progress } from "@/components/ui/progress";

const levelStyle = {
  Beginner: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  Medium: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  Advance: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

// courses created in the last NEW_COURSE_DAYS days get a "New" badge
const NEW_COURSE_DAYS = 7;
export const isNewCourse = (course) =>
  Boolean(course?.createdAt) &&
  Date.now() - new Date(course.createdAt).getTime() < NEW_COURSE_DAYS * 24 * 60 * 60 * 1000;

// `progress` is passed only on My Learning -> card shows progress and opens the course player
const Course = ({ course, progress }) => {
  const link = progress ? `/course-progress/${course._id}` : `/course-detail/${course._id}`;
  const hasRating = (course.totalReviews || 0) > 0;

  return (
    <Link
      to={link}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-teal-900/5 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
    >
      {/* thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        {course.courseThumbnail ? (
          <img
            src={course.courseThumbnail}
            alt={course.courseTitle}
            loading="lazy"
            className="size-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid size-full place-items-center bg-brand-gradient text-3xl font-extrabold text-white/90">
            {course.courseTitle?.charAt(0)}
          </div>
        )}
        {!progress && (isNewCourse(course) || course.isFree) && (
          <div className="absolute left-3 top-3 flex gap-1.5">
            {isNewCourse(course) && (
              <span className="rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-950 shadow">
                New
              </span>
            )}
            {course.isFree && (
              <span className="rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow">
                Free
              </span>
            )}
          </div>
        )}
      </div>

      {/* body */}
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-semibold uppercase tracking-wide text-primary">
            {course.category}
          </span>
          {course.courseLevel && (
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                levelStyle[course.courseLevel] || "bg-muted text-muted-foreground"
              }`}
            >
              {course.courseLevel}
            </span>
          )}
        </div>

        <h3 className="line-clamp-2 min-h-[2.75rem] text-[15px] font-bold leading-snug text-foreground group-hover:text-primary">
          {course.courseTitle}
        </h3>

        <div className="flex items-center gap-2">
          <Avatar className="size-6">
            <AvatarImage src={course.creator?.photoUrl || undefined} alt={course.creator?.name} />
            <AvatarFallback className="bg-secondary text-[10px] font-bold text-secondary-foreground">
              {course.creator?.name?.charAt(0)?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="truncate text-sm text-muted-foreground">{course.creator?.name}</span>
        </div>

        <div className="flex items-center gap-1.5 text-sm">
          {hasRating ? (
            <>
              <span className="font-bold text-amber-600 dark:text-amber-400">
                {(course.averageRating || 0).toFixed(1)}
              </span>
              <StarDisplay rating={course.averageRating || 0} size={14} />
              <span className="text-muted-foreground">({course.totalReviews})</span>
            </>
          ) : (
            <span className="text-xs font-medium text-muted-foreground">New course · no ratings yet</span>
          )}
        </div>

        <div className="mt-auto pt-2">
          {progress ? (
            <div className="space-y-1.5">
              <Progress value={progress.percent} className="h-2" />
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {progress.completed
                    ? "Completed"
                    : `${progress.percent}% complete (${progress.completedLectures}/${progress.totalLectures})`}
                </span>
                <span className="font-bold text-primary">
                  {progress.completed ? "Watch again" : progress.started ? "Resume" : "Start course"}
                </span>
              </div>
            </div>
          ) : course.isFree ? (
            <span className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">Free</span>
          ) : (
            <span className="text-lg font-extrabold text-foreground">
              ₹{Number(course.coursePrice || 0).toLocaleString("en-IN")}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default Course;
