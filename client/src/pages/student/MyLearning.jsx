import { useState } from "react";
import { Link } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import Course from "./Course";
import { CourseSkeleton } from "./Courses";
import { Button } from "@/components/ui/button";
import { useLoadUserQuery } from "@/features/api/authApi";
import { useGetMyLearningProgressQuery } from "@/features/api/courseProgressApi";

const TABS = [
  { id: "all", label: "All courses" },
  { id: "progress", label: "In progress" },
  { id: "completed", label: "Completed" },
];

const MyLearning = () => {
  const { data, isLoading } = useLoadUserQuery();
  // progress bars (refetch every time the page opens)
  const { data: progressData } = useGetMyLearningProgressQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const [tab, setTab] = useState("all");

  const progressByCourse = progressData?.progress || {};
  const myLearning = (data?.user?.enrolledCourses || [])
    .filter((course) => course && course.isPublished !== false)
    .map((course) => ({
      course,
      progress: progressByCourse[course._id] || {
        percent: 0,
        completedLectures: 0,
        totalLectures: course.lectures?.length || 0,
        completed: false,
        started: false,
      },
    }));

  const counts = {
    all: myLearning.length,
    progress: myLearning.filter((c) => !c.progress.completed).length,
    completed: myLearning.filter((c) => c.progress.completed).length,
  };
  const visible = myLearning.filter(({ progress }) =>
    tab === "all" ? true : tab === "completed" ? progress.completed : !progress.completed
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold tracking-tight">My learning</h1>
        <p className="mt-1 text-muted-foreground">Pick up right where you left off.</p>
      </div>

      {myLearning.length > 0 && (
        <div className="mb-6 flex gap-2 overflow-x-auto border-b border-border">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`-mb-px shrink-0 border-b-2 px-3 pb-3 text-sm font-semibold transition ${
                tab === id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {label} <span className="ml-1 rounded-full bg-muted px-2 py-0.5 text-xs">{counts[id]}</span>
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <CourseSkeleton key={index} />
          ))}
        </div>
      ) : myLearning.length === 0 ? (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-border px-6 py-16 text-center">
          <span className="grid size-16 place-items-center rounded-2xl bg-secondary text-primary">
            <GraduationCap className="size-8" />
          </span>
          <h2 className="mt-4 text-xl font-bold">You haven't enrolled in any course yet</h2>
          <p className="mt-1 max-w-sm text-muted-foreground">
            Explore our courses and start learning something new today.
          </p>
          <Button asChild size="lg" className="mt-5 rounded-xl px-5 font-semibold">
            <Link to="/course/search?query=">Browse courses</Link>
          </Button>
        </div>
      ) : visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border py-12 text-center text-muted-foreground">
          {tab === "completed" ? "No completed courses yet. Keep going!" : "All your courses are completed. 🎉"}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map(({ course, progress }) => (
            <Course key={course._id} course={course} progress={progress} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyLearning;
