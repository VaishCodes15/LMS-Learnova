import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import React from "react";
import { Link } from "react-router-dom";
import { StarDisplay } from "@/components/StarRating";
import { Progress } from "@/components/ui/progress";

// `progress` is passed only on My Learning -> card shows progress and opens the course player
const Course = ({ course, progress }) => {
  const link = progress
    ? `/course-progress/${course._id}`
    : `/course-detail/${course._id}`;
  return (
    <Link to={link}>
      <Card className="h-full flex flex-col p-0 overflow-hidden rounded-lg dark:bg-gray-800 bg-white shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
        <div className="relative h-40 sm:h-44 w-full bg-gray-100 dark:bg-gray-900 flex items-center justify-center overflow-hidden">
          <img
            src={course.courseThumbnail}
            alt="course"
            className="w-full h-full object-contain"
          />
        </div>
        <CardContent className="flex-1 flex flex-col justify-between px-4 py-3 space-y-2">
          <h1 className="hover:underline font-bold text-lg truncate cursor-pointer">
            {course.courseTitle}
          </h1>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 ">
              <Avatar className="h-8 w-8 cursor-pointer">
                <AvatarImage
                  src={
                    course.creator?.photoUrl || "https://github.com/shadcn.png"
                  }
                  alt="@shadcn"
                />
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>
              <h1 className="font-medium text-sm">{course.creator?.name}</h1>
            </div>
            <Badge className="bg-blue-600 text-white px-2 py-1 text-xs rounded-full">
              {course.courseLevel}
            </Badge>
          </div>
          <div className="flex items-center gap-1.5 text-sm">
            <span className="font-semibold text-amber-600">
              {(course.averageRating || 0).toFixed(1)}
            </span>
            <StarDisplay rating={course.averageRating || 0} size={14} />
            <span className="text-muted-foreground">
              ({course.totalReviews || 0})
            </span>
          </div>
          {progress ? (
            <div className="space-y-1.5">
              <Progress value={progress.percent} className="h-2" />
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {progress.completed
                    ? "Completed"
                    : `${progress.percent}% complete (${progress.completedLectures}/${progress.totalLectures})`}
                </span>
                <span className="font-semibold text-blue-600">
                  {progress.completed ? "Watch again" : progress.started ? "Resume" : "Start course"}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-lg font-bold">
              {course.isFree ? (
                <span className="text-green-600">Free course</span>
              ) : (
                <span>₹{course.coursePrice}</span>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
};

export default Course;
