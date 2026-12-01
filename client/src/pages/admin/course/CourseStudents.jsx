import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, TrendingUp, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useGetCourseStudentsQuery } from "@/features/api/courseApi";

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

const StatCard = ({ icon: Icon, label, value }) => (
  <Card>
    <CardContent className="flex items-center gap-4 p-5">
      <div className="rounded-full bg-secondary p-3 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </CardContent>
  </Card>
);

const CourseStudents = () => {
  const { courseId } = useParams();
  const { data, isLoading, isError, error } = useGetCourseStudentsQuery(courseId);

  if (isLoading) return <p>Loading students...</p>;
  if (isError)
    return (
      <p className="text-red-600">
        {error?.data?.message || "Failed to load students."}
      </p>
    );

  const { course, summary, students } = data;

  return (
    <div className="flex-1 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Enrolled students</h1>
          <p className="text-sm text-muted-foreground">{course.courseTitle}</p>
        </div>
        <Link to={`/admin/course/${courseId}`}>
          <Button variant="outline" className="cursor-pointer">
            <ArrowLeft className="mr-1 h-4 w-4" /> Back to course
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Users} label="Total students" value={summary.totalStudents} />
        <StatCard icon={CheckCircle2} label="Completed course" value={summary.completedCount} />
        <StatCard icon={TrendingUp} label="Average progress" value={`${summary.averageProgress}%`} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Students ({students.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {students.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No students have enrolled in this course yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Enrollment</TableHead>
                    <TableHead>Enrolled on</TableHead>
                    <TableHead className="min-w-[180px]">Progress</TableHead>
                    <TableHead>Last activity</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((student) => (
                    <TableRow key={student._id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={student.photoUrl || "https://github.com/shadcn.png"} alt={student.name} />
                            <AvatarFallback>{student.name?.charAt(0)?.toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{student.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {student.enrollmentType === "paid" ? (
                          <Badge className="bg-primary text-primary-foreground">Paid ₹{student.amountPaid}</Badge>
                        ) : (
                          <Badge className="bg-green-600 text-white">Free</Badge>
                        )}
                      </TableCell>
                      <TableCell>{formatDate(student.enrolledAt)}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Progress value={student.percent} className="h-2" />
                          <p className="text-xs text-muted-foreground">
                            {student.percent}% ({student.completedLectures}/{student.totalLectures} lectures)
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{formatDate(student.lastActivity)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CourseStudents;
