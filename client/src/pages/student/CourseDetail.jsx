// import BuyCourseButton from "@/components/BuyCourseButton";
// import { Button } from "@/components/ui/button";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardFooter,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import { Separator } from "@/components/ui/separator";
// import { useGetCourseDetailWithStatusQuery } from "@/features/api/purchaseApi";
// import { BadgeInfo, Lock, PlayCircle } from "lucide-react";
// import React from "react";
// import ReactPlayerImport from "react-player";
// import { useNavigate, useParams } from "react-router-dom";

// //
// const PlayerComponent =
//   typeof ReactPlayerImport === "function"
//     ? ReactPlayerImport
//     : ReactPlayerImport?.default;

// const CourseDetail = () => {
//   const params = useParams();
//   const courseId = params.courseId;
//   const navigate = useNavigate();

//   const {data,isLoading,isError} = useGetCourseDetailWithStatusQuery(courseId);

//   if(isLoading) return <h1>Loading...</h1>
//   if(isError) return <h1>Failed to load course details</h1>

//   const {course,purchased} = data;
//   const handleContinueCourse = ()=>{
//     if(purchased){
// navigate(`/course-progress/${courseId}`)
//     }
//   }

//   //
//   const lectures = course?.lectures || [];

//   // Hamesha 1st video (index 0 - intro) free preview ke liye
//   const introLecture = lectures[0];
//   const introVideoUrl = introLecture?.videoUrl
//     ? introLecture.videoUrl.replace(/^http:\/\//i, "https://")
//     : "";

//   return (
//     <div className="space-y-5">
//       <div className="bg-[#2D2F31] text-white">
//         <div className="max-w-7xl mx-auto py-8 px-4 md:px-8 flex flex-col gap-2">
//           <h1 className="font-bold text-2xl md:text-3xl">{course?.courseTitle}</h1>
//           <p className="text-base md:text-lg">{course?.subTitle || "Course Subtitle"}</p>
//           <p>
//             Created By{" "}
//             <span className="text-[#C0C4FC] underline italic">{course?.creator.name}</span>
//           </p>
//           <div className="flex item-center gap-2 text-sm">
//             <BadgeInfo size={16} />
//             <p>Last updated on : {course?.createdAt.split("T")[0]}</p>
//           </div>
//           <p>Students enrolled : {course?.enrolledStudents.length}</p>
//         </div>
//       </div>
//       <div className="max-w-7xl mx-auto my-5 px-4 md:px-8 flex flex-col lg:flex-row justify-between gap-10">
//         <div className="w-full lg:w-1/2 space-y-5">
//           <h1 className="font-bold text-xl md:text-2xl">Description</h1>
//           <p className="text-sm" dangerouslySetInnerHTML={{__html:course.description}}/>
//           <Card>
//             <CardHeader>
//               <CardTitle>Course Content</CardTitle>
//               <CardDescription>{lectures.length} Lectures</CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-3">
//               {course.lectures.map((lecture, idx) => (
//                 <div key={idx} className="flex items-center gap-3 text-sm">
//                   <span>
//                     {true ? <PlayCircle size={14} /> : <Lock size={14} />}
//                   </span>
//                   <p>{lecture.lectureTitle}</p>
//                 </div>
//               ))}
//             </CardContent>
//           </Card>
//         </div>
//         <div className="w-full lg:w-1/3">
//           <Card>
//             <CardContent className="p-4 flex flex-col">
//               <div className="w-full aspect-video mb-4">
//               {/* <ReactPlayer
//               width="100%"
//               height={"100%"}
//               url={course.lectures[0].videoUrl}
//               controls={true}
//               /> */}
//               {introVideoUrl && typeof PlayerComponent === "function" ? (
//                   <PlayerComponent
//                     width="100%"
//                     height="100%"
//                     url={introVideoUrl}
//                     controls={true}
//                   />
//                 ) : introVideoUrl ? (
//                   <video
//                     src={introVideoUrl}
//                     controls
//                     className="w-full h-full object-contain"
//                   />
//                 ) : (
//                   <div className="w-full h-full flex items-center justify-center text-white text-sm">
//                     No intro video available
//                   </div>
//                 )}
//               </div>
//               <h1>{introLecture?.lectureTitle || "Lecture Title"}</h1>
//               <Separator className="my-2" />
//               <h1 className="text-lg md:text-xl font-semibold">₹{course?.coursePrice ?? "Course Price"}</h1>
//             </CardContent>
//             <CardFooter className="flex justify-center p-4">
//               {purchased ? (
//                 <Button onClick={handleContinueCourse} className="text-white bg-black w-full cursor-pointer">Continue course</Button>
//               ) : (
//                 <BuyCourseButton courseId={courseId}/>
//               )}
//             </CardFooter>
//           </Card>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CourseDetail;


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
import { useGetCourseDetailWithStatusQuery } from "@/features/api/purchaseApi";
import { BadgeInfo, Lock, PlayCircle } from "lucide-react";
import React from "react";
import ReactPlayerImport from "react-player";
import { useNavigate, useParams } from "react-router-dom";

const PlayerComponent =
  typeof ReactPlayerImport === "function"
    ? ReactPlayerImport
    : ReactPlayerImport?.default;

const CourseDetail = () => {
  const params = useParams();
  const courseId = params.courseId;
  const navigate = useNavigate();

  const { data, isLoading, isError } =
    useGetCourseDetailWithStatusQuery(courseId);

  if (isLoading) return <h1>Loading...</h1>;
  if (isError) return <h1>Failed to load course details</h1>;

  const { course, purchased } = data;
  const handleContinueCourse = () => {
    if (purchased) {
      navigate(`/course-progress/${courseId}`);
    }
  };

  const lectures = course?.lectures || [];

  const previewLecture = lectures.find(
    (lec) => lec?.isPreviewFree && lec?.videoUrl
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
          <p>Students enrolled : {course?.enrolledStudents.length}</p>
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
                  Boolean(purchased) || Boolean(lecture?.isPreviewFree);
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
              <h1 className="text-lg md:text-xl font-semibold">
                ₹{course?.coursePrice ?? "Course Price"}
              </h1>
            </CardContent>

            <CardFooter className="flex justify-center p-4">
              {purchased ? (
                <Button
                  onClick={handleContinueCourse}
                  className="text-white bg-black w-full cursor-pointer"
                >
                  Continue course
                </Button>
              ) : (
                <BuyCourseButton courseId={courseId} />
              )}
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;