import BuyCourseButton from "@/components/BuyCourseButton";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  useEnrollFreeCourseMutation,
  useGetCourseDetailWithStatusQuery,
} from "@/features/api/purchaseApi";
import { authApi } from "@/features/api/authApi";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import { BadgeInfo, Lock, PlayCircle } from "lucide-react";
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

  if (isLoading) return <h1>Loading...</h1>;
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

  return (
    <div className="space-y-5">
      <div className="bg-[#2D2F31] text-white">
        <div className="max-w-7xl mx-auto py-8 px-4 md:px-8 flex flex-col gap-2">
          <h1 className="font-bold text-2xl md:text-3xl">
            {course?.courseTitle}
          </h1>
          <p className="text-base md:text-lg">
            {course?.subTitle || "Course Subtitle"}
          </p>
          <a href="#reviews" className="flex items-center gap-2 text-sm w-fit">
            <span className="font-bold text-amber-400">
              {(course?.averageRating || 0).toFixed(1)}
            </span>
            <StarDisplay rating={course?.averageRating || 0} size={16} />
            <span className="text-[#C0C4FC] underline">
              ({course?.totalReviews || 0}{" "}
              {course?.totalReviews === 1 ? "rating" : "ratings"})
            </span>
          </a>
          <p>
            Created By{" "}
            <span className="text-[#C0C4FC] underline italic">
              {course?.creator.name}
            </span>
          </p>
          <div className="flex item-center gap-2 text-sm">
            <BadgeInfo size={16} />
            <p>Last updated on : {course?.createdAt.split("T")[0]}</p>
          </div>
          <p>Students enrolled : {course?.enrolledCount ?? 0}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto my-5 px-4 md:px-8 flex flex-col lg:flex-row justify-between gap-10">
        <div className="w-full lg:w-1/2 space-y-5">
          <h1 className="font-bold text-xl md:text-2xl">Description</h1>
          <p
            className="text-sm"
            dangerouslySetInnerHTML={{ __html: course.description }}
          />
          <Card>
            <CardHeader>
              <CardTitle>Course Content</CardTitle>
              <CardDescription>{lectures.length} Lectures</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {lectures.map((lecture, idx) => {
                const isUnlocked =
                  Boolean(hasAccess) || Boolean(lecture?.isPreviewFree);
                return (
                  <div
                    key={lecture?._id || idx}
                    className="flex items-center gap-3 text-sm"
                  >
                    <span>
                      {isUnlocked ? (
                        <PlayCircle size={14} />
                      ) : (
                        <Lock size={14} />
                      )}
                    </span>
                    <p>{lecture.lectureTitle}</p>
                  </div>
                );
              })}
            </CardContent>
          </Card>
          <CourseReviews
            courseId={courseId}
            purchased={purchased || enrolled}
            creatorId={course?.creator?._id}
          />
        </div>

        <div className="w-full lg:w-1/3">
          <Card>
            <CardContent className="p-4 flex flex-col">
              <div className="w-full aspect-video mb-4 rounded-lg overflow-hidden bg-slate-900">
                {previewVideoUrl && typeof PlayerComponent === "function" ? (
                  <PlayerComponent
                    width="100%"
                    height="100%"
                    url={previewVideoUrl}
                    controls={true}
                  />
                ) : previewVideoUrl ? (
                  <video
                    src={previewVideoUrl}
                    controls
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white text-sm">
                    No video available.
                  </div>
                )}
              </div>

              <h1>{previewLecture?.lectureTitle || "No Preview Lecture"}</h1>
              <Separator className="my-2" />
              {isFree ? (
                <h1 className="text-lg md:text-xl font-semibold text-green-600">
                  Free
                </h1>
              ) : (
                <h1 className="text-lg md:text-xl font-semibold">
                  ₹{course?.coursePrice}
                </h1>
              )}
            </CardContent>

            <CardFooter className="flex flex-col items-center gap-2 p-4">
              {hasAccess ? (
                <Button
                  onClick={handleContinueCourse}
                  disabled={isEnrolling}
                  className="text-white bg-black w-full cursor-pointer"
                >
                  {isEnrolling
                    ? "Please wait..."
                    : isCreator
                      ? "Preview your course"
                      : "Continue course"}
                </Button>
              ) : (
                <BuyCourseButton courseId={courseId} />
              )}
              {isFree && (
                <p className="text-sm font-medium text-green-600">
                  Free course
                </p>
              )}
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
