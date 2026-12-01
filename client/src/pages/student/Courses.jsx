import { Link } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import Course from "./Course";
import { useGetPublishedCourseQuery } from "@/features/api/courseApi";

const Courses = () => {
  const { data, isLoading, isError } = useGetPublishedCourseQuery();
  const courses = data?.courses || [];

  return (
    <section className="py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-primary">Explore</p>
            <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">Our courses</h2>
            <p className="mt-2 text-muted-foreground">
              Hand-picked courses to help you build real, job-ready skills.
            </p>
          </div>
          <Button asChild variant="outline" size="lg" className="w-fit rounded-xl px-4 font-semibold">
            <Link to="/course/search?query=">
              View all courses <ArrowRight />
            </Link>
          </Button>
        </div>

        {isError ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
            Could not load courses right now. Please try again later.
          </div>
        ) : !isLoading && courses.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border p-12 text-center">
            <BookOpen className="size-10 text-muted-foreground" />
            <p className="mt-3 font-semibold">No courses published yet</p>
            <p className="text-sm text-muted-foreground">New courses are coming soon. Check back later!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {isLoading
              ? Array.from({ length: 8 }).map((_, index) => <CourseSkeleton key={index} />)
              : courses.map((course) => <Course key={course._id} course={course} />)}
          </div>
        )}
      </div>
    </section>
  );
};

export default Courses;

export const CourseSkeleton = () => (
  <div className="overflow-hidden rounded-2xl border border-border bg-card">
    <Skeleton className="aspect-video w-full rounded-none bg-muted" />
    <div className="space-y-3 p-4">
      <Skeleton className="h-4 w-24 bg-muted" />
      <Skeleton className="h-5 w-4/5 bg-muted" />
      <div className="flex items-center gap-2">
        <Skeleton className="size-6 rounded-full bg-muted" />
        <Skeleton className="h-4 w-24 bg-muted" />
      </div>
      <Skeleton className="h-5 w-16 bg-muted" />
    </div>
  </div>
);
