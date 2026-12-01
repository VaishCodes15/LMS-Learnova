import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useCreateLectureMutation,
  useGetCourseLectureQuery,
  useReorderLecturesMutation,
} from "@/features/api/courseApi";
import { Loader2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import Lecture from "./Lecture";

const CreateLecture = () => {
  const [lectureTitle, setLectureTitle] = useState("");
  const params = useParams();
  const courseId = params.courseId;
  const navigate = useNavigate();

  const [createLecture, { data, isLoading, error, isSuccess }] =
    useCreateLectureMutation();

  const {
    data: lectureData,
    isLoading: lectureLoading,
    isError: lectureError,
    refetch
  } = useGetCourseLectureQuery(courseId);

  const [reorderLectures, { isLoading: isReordering }] = useReorderLecturesMutation();
  // local copy so the list moves instantly while the new order is saved
  const [lectures, setLectures] = useState([]);
  useEffect(() => {
    setLectures(lectureData?.lectures || []);
  }, [lectureData]);

  const createLectureHandler = async () => {
    if (!lectureTitle.trim()) {
      toast.error("Please enter a lecture title.");
      return;
    }
    await createLecture({ lectureTitle: lectureTitle.trim(), courseId });
  };

  const moveLecture = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= lectures.length) return;
    const previous = lectures;
    const reordered = [...lectures];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setLectures(reordered);
    try {
      await reorderLectures({
        courseId,
        lectureIds: reordered.map((lec) => lec._id),
      }).unwrap();
    } catch (err) {
      setLectures(previous); // undo on failure
      toast.error(err?.data?.message || "Failed to change lecture order.");
    }
  };

  useEffect(() => {
    if (isSuccess) {
      refetch();
      setLectureTitle("");
      toast.success(data?.message || "Lecture created.");
    }
    if (error) {
      toast.error(error?.data?.message || "Failed to create lecture.");
    }
  }, [isSuccess, error]);

  return (
    <div className="flex-1 mx-10">
      <div className="mb-4">
        <h1 className="font-bold text-xl">Let's add a new lecture</h1>
        <p className="text-sm">Add some basic details for your new lecture</p>
      </div>
      <div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input
              type="text"
              value={lectureTitle}
              onChange={(e) => setLectureTitle(e.target.value)}
              placeholder="Your Title Name"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="hover:cursor-pointer hover:bg-accent"
              onClick={() => navigate(`/admin/course/${courseId}`)}
            >
              Back to course
            </Button>
            <Button
              className="text-primary-foreground bg-primary hover:bg-primary/90 hover:cursor-pointer"
              disabled={isLoading}
              onClick={createLectureHandler}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait
                </>
              ) : (
                "Create lecture"
              )}
            </Button>
          </div>
          <div className="mt-10">
            {lectureLoading ? (
              <p>Loading lectures...</p>
            ) : lectureError ? (
              <p>Failed to load lectures.</p>
            ) : lectures.length === 0 ? (
              <p>No lectures available.</p>
            ) : (
              <>
                <p className="mb-1 text-sm text-muted-foreground">
                  Use the arrows to change the order students see the lectures in.
                </p>
                {lectures.map((lecture, index) => (
                  <Lecture
                    key={lecture._id}
                    lecture={lecture}
                    courseId={courseId}
                    index={index}
                    isFirst={index === 0}
                    isLast={index === lectures.length - 1}
                    disabled={isReordering}
                    onMoveUp={() => moveLecture(index, -1)}
                    onMoveDown={() => moveLecture(index, 1)}
                  />
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default CreateLecture;
