import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useGetCreatorCourseQuery } from "@/features/api/courseApi";
import { Edit, Users } from "lucide-react";
import React from "react";
import { useNavigate } from "react-router-dom";


const CourseTable = () => {
  const { data, isLoading } = useGetCreatorCourseQuery();
  const navigate = useNavigate();

  if (isLoading) return <h1>Loading...</h1>;

  const courses = data?.courses || [];
  const totalPrice = courses.reduce(
    (sum, course) => sum + (Number(course?.coursePrice) || 0),
    0,
  );

  return (
    <div>
      <Button
        onClick={() => navigate(`create`)}
        className="bg-black text-white hover:cursor-pointer hover:bg-gray-900"
      >
        Create a new course
      </Button>

      <Table>
        <TableCaption>A list of your courses and its details.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">Price</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Students</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {courses.map((course) => (
            <TableRow className="hover:bg-gray-100" key={course._id}>
              <TableCell className="font-medium">
                {course?.isFree ? "Free" : `₹${course?.coursePrice}`}
              </TableCell>
              <TableCell>
                <Badge className="bg-black text-white">
                  {course.isPublished ? "Published" : "Draft"}
                </Badge>
              </TableCell>
              <TableCell>{course.courseTitle}</TableCell>
              <TableCell>
                <Button
                  className="hover:cursor-pointer"
                  size="sm"
                  variant="ghost"
                  onClick={() => navigate(`${course._id}/students`)}
                  title="View enrolled students"
                >
                  <Users className="h-4 w-4" />
                  {course.enrolledStudents?.length || 0}
                </Button>
              </TableCell>
              <TableCell className="text-right">
                <Button
                  className="hover:cursor-pointer"
                  size="sm"
                  variant="ghost"
                  onClick={() => navigate(`${course._id}`)}
                >
                  <Edit />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={4} className="font-semibold">
              Total ({courses.length}{" "}
              {courses.length === 1 ? "course" : "courses"})
            </TableCell>
            <TableCell className="text-right font-semibold">
              ₹{totalPrice.toLocaleString("en-IN")}
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
};

export default CourseTable;
