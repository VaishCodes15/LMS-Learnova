import { Button } from "@/components/ui/button";
import React from "react";
import { Link } from "react-router-dom";
import CourseTab from "./CourseTab";

const EditCourse = () => {
  return (
    <div className="flex-1">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-bold text-xl">
          Add detailed information regarding course
        </h1>
        <div className="flex flex-wrap items-center gap-1">
          <Link to="students">
            <Button variant="link" className="text-primary hover:cursor-pointer hover:text-primary">
              View students
            </Button>
          </Link>
          <Link to="lecture">
            <Button variant="link" className="text-primary hover:cursor-pointer hover:text-primary">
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
