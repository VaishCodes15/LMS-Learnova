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
import { CheckCircle, CheckCircle2, CirclePlay } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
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

  if (isLoading) return <p>Loading...</p>;
  if (isError) return <p>Failed to load course details</p>;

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

  return (
    <div className="max-w-7xl mx-auto p-4 mt-0">
      {/* display course name & completion action */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <h1 className="text-2xl font-bold">{courseTitle}</h1>

        <div className="flex flex-col items-end gap-1.5">
          <Button
            variant={completed ? "outline" : "default"}
            className="cursor-pointer text-white bg-black"
            onClick={completed ? handleIncompleteCourse : handleCompleteCourse}
          >
            {completed ? (
              <div className="flex items-center">
                <CheckCircle className="h-4 w-4 mr-2" /> <span>Completed</span>
              </div>
            ) : (
              "Mark as completed"
            )}
          </Button>
          <span className="text-xs font-medium text-muted-foreground tracking-wide">
            {completedLecturesCount}/{lectures.length} complete
          </span>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* video section */}
        <div className="flex-1 md:w-3/5 h-fit rounded-lg shadow-lg p-4">
          <div>
            {activeLecture?.videoUrl ? (
              <video
                key={activeLecture._id}
                ref={videoRef}
                src={activeLecture.videoUrl}
                controls
                className="w-full h-auto md:rounded-lg"
                onLoadedMetadata={handleLoadedMetadata}
                onTimeUpdate={() => savePosition(false)}
                onPause={() => savePosition(true)}
                onEnded={handleVideoEnded}
              />
            ) : (
              <div className="w-full aspect-video flex items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                No video available for this lecture.
              </div>
            )}
          </div>
          {/* display current watching lecture title */}
          <div className="mt-2">
            <h3 className="font-medium text-lg">
              {activeLecture
                ? `Lecture ${
                    activeLectureIndex >= 0 ? activeLectureIndex + 1 : 1
                  } : ${activeLecture.lectureTitle}`
                : "No lecture available"}
            </h3>
          </div>
        </div>

        {/* lecture sidebar */}
        <div className="flex flex-col w-full md:w-2/5 border-t md:border-t-0 md:border-l border-gray-200 md:pl-4 pt-4 md:pt-0">
          <h2 className="font-semibold text-xl mb-4">Course Lectures</h2>
          <div className="flex-1 text-sm">
            {lectures.map((lecture) => {
              const done = isLectureCompleted(lecture._id);
              const isSelected = lecture._id === activeLecture?._id;
              return (
                <Card
                  key={lecture._id}
                  className={`py-0 hover:cursor-pointer mb-3 transition transform ${
                    isSelected ? "bg-gray-200" : "dark:bg-gray-800"
                  }`}
                  onClick={() => handleSelectLecture(lecture)}
                >
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center">
                      {done ? (
                        <CheckCircle2
                          size={20}
                          className="text-green-500 mr-2 shrink-0"
                        />
                      ) : (
                        <CirclePlay
                          size={20}
                          className="text-gray-500 mr-2 shrink-0"
                        />
                      )}
                      <div>
                        <CardTitle className="text-lg font-medium">
                          {lecture.lectureTitle}
                        </CardTitle>
                      </div>
                    </div>
                    {done && (
                      <Badge
                        variant="outline"
                        className="text-green-700 bg-green-100"
                      >
                        Completed
                      </Badge>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseProgress;