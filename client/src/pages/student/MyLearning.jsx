import React from "react";
import Course from "./Course";
import { useLoadUserQuery } from "@/features/api/authApi";
import { useGetMyLearningProgressQuery } from "@/features/api/courseProgressApi";

const MyLearning = () => {
  const { data, isLoading } = useLoadUserQuery();
  // progress bars (refetch every time the page opens)
  const { data: progressData } = useGetMyLearningProgressQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const progressByCourse = progressData?.progress || {};
  const myLearning = (data?.user?.enrolledCourses || []).filter(
    (course) => course && course.isPublished !== false
  );

  return (
    <div className="max-w-4xl mx-auto my-10 px-4 md:px-0">
      <h1 className="font-bold text-2xl text-center md:text-left">
        MY LEARNING
      </h1>
      <div className="my-5">
        {isLoading ? (
          <MyLearningSkeleton />
        ) : myLearning.length === 0 ? (
          <p>You are not enrolled in any course.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {myLearning.map((course) => (
              <Course
                key={course._id}
                course={course}
                progress={
                  progressByCourse[course._id] || {
                    percent: 0,
                    completedLectures: 0,
                    totalLectures: course.lectures?.length || 0,
                    completed: false,
                    started: false,
                  }
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyLearning;

// Skeleton component for loading state
const MyLearningSkeleton = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
    {[...Array(3)].map((_, index) => (
      <div
        key={index}
        className="bg-gray-300 dark:bg-gray-700 rounded-lg h-40 animate-pulse"
      ></div>
    ))}
  </div>
);