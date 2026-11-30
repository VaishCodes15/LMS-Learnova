import { Badge } from "@/components/ui/badge";
import React from "react";
import { Link } from "react-router-dom";
import { StarDisplay } from "@/components/StarRating";

const SearchResult = ({ course }) => {
  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-300 py-4 gap-4">
      <Link
        to={`/course-detail/${course._id}`}
        className="flex flex-col md:flex-row gap-4 w-full md:w-auto"
      >
        <img
          src={course.courseThumbnail}
          alt="Course-thumbnail"
          className="h-32 w-full md:w-56 object-cover rounded"
        />
        <div className="flex flex-col gap-2">
          <h1 className="font-bold text-lg md:text-xl">{course.courseTitle}</h1>
          <p className="text-sm text-gray-600">{course.subTitle}</p>
          <p className="text-sm text-gray-700">
            instructor :{" "}
            <span className="font-bold">{course.creator?.name}</span>
          </p>
          <div className="flex items-center gap-1.5 text-sm">
            <span className="font-semibold text-amber-600">
              {(course.averageRating || 0).toFixed(1)}
            </span>
            <StarDisplay rating={course.averageRating || 0} size={14} />
            <span className="text-gray-500">({course.totalReviews || 0})</span>
          </div>
          <Badge className="text-white bg-black w-fit mt-2 md:mt-0">
            {course.courseLevel}
          </Badge>
        </div>
      </Link>
      <div className="mt-4 md:mt-0 md:text-right w-full md:w-auto">
        {course.isFree ? (
          <h1 className="font-bold text-lg md:text-xl text-green-600">
            Free course
          </h1>
        ) : (
          <h1 className="font-bold text-lg md:text-xl">
            ₹{course.coursePrice}
          </h1>
        )}
      </div>
    </div>
  );
};

export default SearchResult;
