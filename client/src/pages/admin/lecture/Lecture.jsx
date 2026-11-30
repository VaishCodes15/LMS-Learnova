import { ArrowDown, ArrowUp, Edit } from "lucide-react";
import React from "react";
import { useNavigate } from "react-router-dom";

const iconButton =
  "rounded p-1 text-gray-600 hover:bg-gray-200 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent dark:text-gray-300 cursor-pointer";

const Lecture = ({ lecture, courseId, index, isFirst, isLast, onMoveUp, onMoveDown, disabled }) => {
  const navigate = useNavigate();
  const goToUpdateLecture = () => {
    navigate(`/admin/course/${courseId}/lecture/${lecture._id}`);
  };
  return (
    <div className="flex items-center justify-between gap-3 bg-[#F7F9FA] dark:bg-[#1F1F1F] px-4 py-2 rounded-md my-2">
      <h1 className="font-bold text-gray-800 dark:text-gray-100">
        Lecture - {index + 1} {lecture.lectureTitle}
        {!lecture.videoUrl && (
          <span className="ml-2 text-xs font-medium text-amber-600">(no video yet)</span>
        )}
      </h1>
      <div className="flex shrink-0 items-center gap-1">
        {/* change lecture order */}
        <button
          type="button"
          onClick={onMoveUp}
          disabled={disabled || isFirst}
          className={iconButton}
          aria-label="Move lecture up"
          title="Move up"
        >
          <ArrowUp size={18} />
        </button>
        <button
          type="button"
          onClick={onMoveDown}
          disabled={disabled || isLast}
          className={iconButton}
          aria-label="Move lecture down"
          title="Move down"
        >
          <ArrowDown size={18} />
        </button>
        <button
          type="button"
          onClick={goToUpdateLecture}
          className={iconButton}
          aria-label="Edit lecture"
          title="Edit lecture"
        >
          <Edit size={18} />
        </button>
      </div>
    </div>
  );
};

export default Lecture;
