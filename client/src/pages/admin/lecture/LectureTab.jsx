import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import {
  useEditLectureMutation,
  useGetLectureByIdQuery,
  useRemoveLectureMutation,
} from "@/features/api/courseApi";
import axios from "axios";
import { Loader2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { API_URL } from "@/config";

const MEDIA_API = `${API_URL}/media`;

const LectureTab = () => {
  const [lectureTitle, setLectureTitle] = useState("");
  const [uploadVideoInfo, setUploadVideoInfo] = useState(null);
  const [isFree, setIsFree] = useState(false);
  const [mediaProgress, setMediaProgress] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [btnDisable, setButtonDisable] = useState(true);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const params = useParams();
  const navigate = useNavigate();
  const { courseId, lectureId } = params;

  const { data: lectureData } = useGetLectureByIdQuery(lectureId);
  const lecture = lectureData?.lecture;

  useEffect(() => {
    if (lecture) {
      setLectureTitle(lecture.lectureTitle || "");
      setIsFree(Boolean(lecture.isPreviewFree));
      if (lecture.videoUrl) {
        setUploadVideoInfo({
          videoUrl: lecture.videoUrl,
          publicId: lecture.publicId || "",
        });
      }
    }
  }, [lecture]);

  const [editLecture, { data, isLoading, error, isSuccess }] =
    useEditLectureMutation();
  const [
    removeLecture,
    { data: removeData, isLoading: removeLoading, isSuccess: removeSuccess },
  ] = useRemoveLectureMutation();

  const fileChangeHandler = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append("file", file);
      setMediaProgress(true);
      try {
        const res = await axios.post(`${MEDIA_API}/upload-video`, formData, {
          withCredentials: true, // send login cookie (upload is instructor-only)
          onUploadProgress: ({ loaded, total }) => {
            setUploadProgress(Math.round((loaded * 100) / total));
          },
        });

        if (res.data.success) {
          setUploadVideoInfo({
            videoUrl: res.data.data.url,
            publicId: res.data.data.public_id,
          });

          setButtonDisable(false);
          toast.success(res.data.message);
        }
      } catch (error) {
        console.log(error);
        toast.error(error?.response?.data?.message || "Video upload failed");
      } finally {
        setMediaProgress(false);
      }
    }
  };

  const editLectureHandler = async () => {
    const hasVideo = Boolean(uploadVideoInfo?.videoUrl || lecture?.videoUrl);

    if (!lectureTitle.trim() || !hasVideo) {
      toast.error(
        "All fields are required — please upload a lecture video before updating."
      );
      return;
    }

    await editLecture({
      lectureTitle: lectureTitle.trim(),
      videoInfo: uploadVideoInfo,
      isPreviewFree: isFree,
      courseId,
      lectureId,
    });
  };

  const confirmRemoveLectureHandler = async () => {
    await removeLecture(lectureId);
    setShowConfirmModal(false);
  };

  //for update
  useEffect(() => {
    if (isSuccess) {
      toast.success(data?.message || "Lecture updated.");
    }
    if (error) {
      toast.error(error?.data?.message || "Failed to update lecture.");
    }
  }, [isSuccess, error, data]);

  //remove lecture use effect
  useEffect(() => {
    if (removeSuccess) {
      toast.success(removeData?.message || "Lecture removed.");
      navigate(`/admin/course/${courseId}/lecture`);
    }
  }, [removeSuccess, removeData, navigate, courseId]);

  return (
    <>
      <Card className="w-full">
        <CardHeader className="flex justify-between">
          <div>
            <CardTitle>Edit Lecture</CardTitle>
            <CardDescription>
              Make changes and click 'Update Lecture' when done.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              className="bg-destructive text-white hover:bg-destructive/90 cursor-pointer"
              variant="desctructive"
              onClick={() => setShowConfirmModal(true)}
              disabled={removeLoading}
            >
              {removeLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Please wait...
                </>
              ) : (
                "Remove Lecture"
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 mt-4">
            <Label>Title</Label>
            <Input
              value={lectureTitle}
              onChange={(e) => setLectureTitle(e.target.value)}
              type="text"
              placeholder="Ex. Introduction to JS"
            />
          </div>
          <div className="space-y-2 mt-6">
            <Label>
              Video <span className="text-red-500">*</span>
            </Label>
            <Input
              type="file"
              accept="video/*"
              className="w-full max-w-md cursor-pointer"
              onChange={fileChangeHandler}
            />
          </div>
          <div className="flex items-center space-x-2 my-5">
            <Switch
              checked={isFree}
              onCheckedChange={setIsFree}
              id="airplane-mode"
            />
            <Label htmlFor="airplane-mode">Is this video lecture free?</Label>
          </div>
          {mediaProgress && (
            <div className="my-4">
              <Progress value={uploadProgress} />
              <p>{uploadProgress}% uploaded</p>
            </div>
          )}
          <div className="mt-7">
            <Button
              className="text-primary-foreground bg-primary cursor-pointer"
              onClick={editLectureHandler}
              disabled={isLoading || mediaProgress}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Please wait...
                </>
              ) : (
                "Update Lecture"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-sm rounded-lg bg-card p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-foreground">
              Remove Lecture
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Are you sure you want to remove lecture?
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                className="cursor-pointer"
                disabled={removeLoading}
                onClick={() => setShowConfirmModal(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-destructive text-white hover:bg-destructive/90 cursor-pointer"
                disabled={removeLoading}
                onClick={confirmRemoveLectureHandler}
              >
                {removeLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Removing...
                  </>
                ) : (
                  "Yes, Remove"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default LectureTab;