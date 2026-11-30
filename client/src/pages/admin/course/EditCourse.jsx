import { Button } from "@/components/ui/button";
import React from "react";
import { Link } from "react-router-dom";
import CourseTab from "./CourseTab";

const EditCourse = () => {
  return (
    <div className="flex-1">
      <div className="flex items-center justify-between mb-5">
        <h1 className="font-bold text-xl">
          Add detailed information regarding course
        </h1>
        <div className="flex items-center gap-1">
          <Link to="students">
            <Button variant="link" className="text-blue-700 hover:cursor-pointer hover:text-blue-800">
              View students
            </Button>
          </Link>
          <Link to="lecture">
            <Button variant="link" className="text-blue-700 hover:cursor-pointer hover:text-blue-800">
              Go to lectures page
            </Button>
          </Link>
        </div>
      </div>
      <CourseTab/>
    </div>
  );
};

export default EditCourse;
