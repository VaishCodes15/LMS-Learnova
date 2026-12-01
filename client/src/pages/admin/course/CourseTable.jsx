import { Link, useNavigate } from "react-router-dom";
import { Edit, Plus, SquareLibrary, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useGetCreatorCourseQuery } from "@/features/api/courseApi";

// live / waiting for admin review / changes needed / draft
const STATUS_STYLE = {
  live: ["Live", "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300", "bg-emerald-500"],
  pending: ["In review", "bg-amber-500/10 text-amber-700 dark:text-amber-300", "bg-amber-500"],
  rejected: ["Changes needed", "bg-destructive/10 text-destructive", "bg-destructive"],
  draft: ["Draft", "bg-muted text-muted-foreground", "bg-muted-foreground/60"],
};

const StatusBadge = ({ course }) => {
  const key = course.isPublished ? "live" : course.reviewStatus || "draft";
  const [label, tone, dot] = STATUS_STYLE[key] || STATUS_STYLE.draft;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone}`}>
      <span className={`size-1.5 rounded-full ${dot}`} /> {label}
    </span>
  );
};

const price = (course) =>
  course?.isFree ? "Free" : `₹${Number(course?.coursePrice || 0).toLocaleString("en-IN")}`;

const CourseTable = () => {
  const { data, isLoading } = useGetCreatorCourseQuery();
  const navigate = useNavigate();
  const courses = data?.courses || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">My courses</h1>
          <p className="text-muted-foreground">
            {courses.length} {courses.length === 1 ? "course" : "courses"} ·{" "}
            {courses.filter((c) => c.isPublished).length} live ·{" "}
            {courses.filter((c) => c.reviewStatus === "pending").length} in review
          </p>
        </div>
        <Button asChild size="lg" className="rounded-xl font-semibold">
          <Link to="/admin/course/create">
            <Plus /> Create a new course
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      ) : courses.length === 0 ? (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
            <SquareLibrary className="size-7" />
          </span>
          <h2 className="mt-4 text-xl font-bold">No courses yet</h2>
          <p className="mt-1 text-muted-foreground">Create your first course and start teaching.</p>
          <Button asChild className="mt-5 rounded-xl">
            <Link to="/admin/course/create">Create course</Link>
          </Button>
        </div>
      ) : (
        <>
          {/* desktop / tablet: table */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card md:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/60 hover:bg-muted/60">
                  <TableHead className="pl-5">Course</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Students</TableHead>
                  <TableHead className="pr-5 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {courses.map((course) => (
                  <TableRow key={course._id}>
                    <TableCell className="pl-5">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                          {course.courseThumbnail && (
                            <img src={course.courseThumbnail} alt="" className="size-full object-cover" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-xs truncate font-semibold">{course.courseTitle}</p>
                          <p className="text-xs text-muted-foreground">{course.category}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold">{price(course)}</TableCell>
                    <TableCell>
                      <StatusBadge course={course} />
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => navigate(`${course._id}/students`)}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium hover:bg-muted"
                        title="View enrolled students"
                      >
                        <Users className="size-4 text-primary" />
                        {course.enrolledStudents?.length || 0}
                      </button>
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      <Button variant="outline" size="sm" className="rounded-lg" onClick={() => navigate(`${course._id}`)}>
                        <Edit /> Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* mobile: cards */}
          <div className="space-y-3 md:hidden">
            {courses.map((course) => (
              <div key={course._id} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex gap-3">
                  <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {course.courseThumbnail && (
                      <img src={course.courseThumbnail} alt="" className="size-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-semibold leading-snug">{course.courseTitle}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <StatusBadge course={course} />
                      <span className="text-sm font-semibold">{price(course)}</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Button variant="outline" className="rounded-lg" onClick={() => navigate(`${course._id}/students`)}>
                    <Users /> {course.enrolledStudents?.length || 0}{" "}
                    {(course.enrolledStudents?.length || 0) === 1 ? "student" : "students"}
                  </Button>
                  <Button className="rounded-lg" onClick={() => navigate(`${course._id}`)}>
                    <Edit /> Edit course
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default CourseTable;
