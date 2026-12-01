import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import {
  useCompleteCourseMutation,
  useGetCourseProgressQuery,
  useInCompleteCourseMutation,
  useSaveLastWatchedMutation,
  useUpdateLectureProgressMutation,
} from "@/features/api/courseProgressApi";
import { ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, CirclePlay, PlayCircle, RotateCcw } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import React, { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

const CourseProgress = () => {
  const params = useParams();
  const courseId = params.courseId;
  const { data, isLoading, isError, refetch } =
    useGetCourseProgressQuery(courseId);

  const [updateLectureProgress] = useUpdateLectureProgressMutation();
  const [saveLastWatched] = useSaveLastWatchedMutation();
  const videoRef = useRef(null);
  const lastSavedAtRef = useRef(0); // time (ms) of last position save
  const resumedRef = useRef(false); // jump to saved position only once
  const [
    completeCourse,
    { data: markCompleteData, isSuccess: completedSuccess },
  ] = useCompleteCourseMutation();
  const [
    inCompleteCourse,
    { data: markInCompleteData, isSuccess: inCompletedSuccess },
  ] = useInCompleteCourseMutation();

  const [currentLecture, setCurrentLecture] = useState(null);
  const autoCompletedRef = useRef(false);

  useEffect(() => {
    if (completedSuccess) {
      refetch();
      toast.success(markCompleteData?.message || "Course marked as completed!");
    }
    if (inCompletedSuccess) {
      autoCompletedRef.current = false;
      refetch();
      toast.success(
        markInCompleteData?.message || "Course marked as incompleted!"
      );
    }
  }, [
    completedSuccess,
    inCompletedSuccess,
    markCompleteData,
    markInCompleteData,
    refetch,
  ]);

  if (isLoading)
    return (
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 md:px-6 lg:grid-cols-[1fr_360px]">
        <div className="aspect-video animate-pulse rounded-2xl bg-muted" />
        <div className="h-80 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  if (isError)
    return (
      <div className="py-24 text-center">
        <p className="text-lg font-semibold">Could not open this course.</p>
        <Link to="/my-learning" className="mt-2 inline-block text-primary hover:underline">
          Back to My Learning
        </Link>
      </div>
    );

  const { courseDetails, progress, completed, lastLectureId, lastPosition } =
    data.data;
  const { courseTitle } = courseDetails;
  const lectures = courseDetails?.lectures || [];

  // resume: last watched lecture -> first unfinished lecture -> first lecture
  const lastWatchedLecture = lectures.find((lec) => lec._id === lastLectureId);
  const firstUnfinished = lectures.find(
    (lec) => !progress.some((p) => p.lectureId === lec._id && p.viewed)
  );
  const activeLecture =
    currentLecture || lastWatchedLecture || firstUnfinished || lectures[0];

  const isLectureCompleted = (lectureId) => {
    return progress.some((prog) => prog.lectureId === lectureId && prog.viewed);
  };

  const completedLecturesCount = lectures.filter((lec) =>
    isLectureCompleted(lec._id)
  ).length;

  // Sirf video end hone par lecture complete mark hoga
  const handleLectureCompleted = async (lectureId) => {
    if (!lectureId) return;

    const alreadyCompleted = isLectureCompleted(lectureId);
    if (!alreadyCompleted) {
      await updateLectureProgress({ courseId, lectureId });
    }

    const updatedRefetched = await refetch();
    const latestProgress = updatedRefetched?.data?.data?.progress || [];
    const totalDone = lectures.filter((lec) =>
      latestProgress.some((p) => p.lectureId === lec._id && p.viewed)
    ).length;

    if (
      lectures.length > 0 &&
      totalDone === lectures.length &&
      !completed &&
      !autoCompletedRef.current
    ) {
      autoCompletedRef.current = true;
      await completeCourse(courseId);
    }
  };

  // Click karne par sirf lecture switch hoga (green nahi hoga)
  const handleSelectLecture = (lecture) => {
    setCurrentLecture(lecture);
    resumedRef.current = true; // student chose a lecture, start it from the beginning
    saveLastWatched({ courseId, lectureId: lecture._id, position: 0 });
  };

  // save video position (on pause, and every 15 seconds while playing)
  const savePosition = (force = false) => {
    const video = videoRef.current;
    // video.ended: "pause" also fires at the end -> handled by handleVideoEnded
    if (!video || video.ended || !activeLecture?._id) return;
    const now = Date.now();
    if (!force && now - lastSavedAtRef.current < 15000) return;
    lastSavedAtRef.current = now;
    saveLastWatched({
      courseId,
      lectureId: activeLecture._id,
      position: Math.floor(video.currentTime || 0),
    });
  };

  // when the saved lecture loads, jump to where the student stopped
  const handleLoadedMetadata = (e) => {
    if (resumedRef.current) return;
    resumedRef.current = true;
    const video = e.currentTarget;
    if (
      activeLecture?._id === lastLectureId &&
      lastPosition > 5 &&
      lastPosition < (video.duration || 0) - 5
    ) {
      video.currentTime = lastPosition;
      const mins = Math.floor(lastPosition / 60);
      const secs = String(lastPosition % 60).padStart(2, "0");
      toast.info(`Resumed from ${mins}:${secs}`);
    }
  };

  // video finished -> mark complete and play the next lecture
  const handleVideoEnded = async () => {
    const finishedIndex = lectures.findIndex((lec) => lec._id === activeLecture?._id);
    await handleLectureCompleted(activeLecture?._id);
    const nextLecture = lectures[finishedIndex + 1];
    if (nextLecture) {
      setCurrentLecture(nextLecture);
      resumedRef.current = true;
      saveLastWatched({ courseId, lectureId: nextLecture._id, position: 0 });
    }
  };

  const handleCompleteCourse = async () => {
    await completeCourse(courseId);
  };

  const handleIncompleteCourse = async () => {
    autoCompletedRef.current = false;
    await inCompleteCourse(courseId);
  };

  const activeLectureIndex = lectures.findIndex(
    (lec) => lec._id === activeLecture?._id
  );

  const percent = lectures.length ? Math.round((completedLecturesCount / lectures.length) * 100) : 0;
  const prevLecture = lectures[activeLectureIndex - 1];
  const nextLecture = lectures[activeLectureIndex + 1];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8">
      {/* ---------- header ---------- */}
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <Link
            to={`/course-detail/${courseId}`}
            className="mb-1 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="size-4" /> Course details
          </Link>
          <h1 className="truncate text-2xl font-extrabold tracking-tight md:text-3xl">{courseTitle}</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-40 sm:w-48">
            <div className="mb-1 flex justify-between text-xs font-semibold">
              <span className="text-muted-foreground">Your progress</span>
              <span className="text-primary">{percent}%</span>
            </div>
            <Progress value={percent} className="h-2" />
            <p className="mt-1 text-xs text-muted-foreground">
              {completedLecturesCount}/{lectures.length} lectures
            </p>
          </div>
          <Button
            variant={completed ? "outline" : "default"}
            size="lg"
            className="shrink-0 rounded-xl font-semibold"
            onClick={completed ? handleIncompleteCourse : handleCompleteCourse}
          >
            {completed ? (
              <>
                <RotateCcw /> Mark incomplete
              </>
            ) : (
              <>
                <CheckCircle2 /> Mark as completed
              </>
            )}
          </Button>
        </div>
      </div>

      {completed && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="size-5 shrink-0" /> Congratulations! You have completed this course. 🎉
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* ---------- video ---------- */}
        <div className="min-w-0">
          <div className="overflow-hidden rounded-2xl bg-ink shadow-lg">
            {activeLecture?.videoUrl ? (
              <video
                key={activeLecture._id}
                ref={videoRef}
                src={activeLecture.videoUrl}
                controls
                controlsList="nodownload"
                className="aspect-video w-full bg-black"
                onLoadedMetadata={handleLoadedMetadata}
                onTimeUpdate={() => savePosition(false)}
                onPause={() => savePosition(true)}
                onEnded={handleVideoEnded}
              />
            ) : (
              <div className="grid aspect-video w-full place-items-center text-sm text-slate-400">
                No video available for this lecture.
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Lecture {activeLectureIndex >= 0 ? activeLectureIndex + 1 : 1} of {lectures.length}
              </p>
              <h2 className="truncate text-lg font-bold">
                {activeLecture ? activeLecture.lectureTitle : "No lecture available"}
              </h2>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button
                variant="outline"
                className="rounded-xl"
                disabled={!prevLecture}
                onClick={() => prevLecture && handleSelectLecture(prevLecture)}
              >
                <ChevronLeft /> Previous
              </Button>
              <Button
                variant="outline"
                className="rounded-xl"
                disabled={!nextLecture}
                onClick={() => nextLecture && handleSelectLecture(nextLecture)}
              >
                Next <ChevronRight />
              </Button>
            </div>
          </div>
        </div>

        {/* ---------- lecture list ---------- */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <div className="border-b border-border px-4 py-3.5">
              <h2 className="font-bold">Course content</h2>
              <p className="text-xs text-muted-foreground">
                {completedLecturesCount} of {lectures.length} completed
              </p>
            </div>
            <ol className="max-h-[60vh] divide-y divide-border overflow-y-auto">
              {lectures.map((lecture, index) => {
                const done = isLectureCompleted(lecture._id);
                const isSelected = lecture._id === activeLecture?._id;
                return (
                  <li key={lecture._id}>
                    <button
                      type="button"
                      onClick={() => handleSelectLecture(lecture)}
                      className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors ${
                        isSelected ? "bg-secondary" : "hover:bg-muted"
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : isSelected ? (
                        <PlayCircle className="size-5 shrink-0 text-primary" />
                      ) : (
                        <CirclePlay className="size-5 shrink-0 text-muted-foreground" />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs text-muted-foreground">Lecture {index + 1}</span>
                        <span
                          className={`block truncate font-semibold ${
                            isSelected ? "text-secondary-foreground" : "text-foreground"
                          }`}
                        >
                          {lecture.lectureTitle}
                        </span>
                      </span>
                      {isSelected && (
                        <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">
                          Playing
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CourseProgress;