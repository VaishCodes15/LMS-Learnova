import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { BadgeCheck, Loader2, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StarDisplay, StarInput } from "@/components/StarRating";
import {
  useAddOrUpdateReviewMutation,
  useDeleteReviewMutation,
  useGetCourseReviewsQuery,
} from "@/features/api/reviewApi";

const PAGE_SIZE = 5;

const CourseReviews = ({ courseId, purchased, creatorId }) => {
  const { user } = useSelector((store) => store.auth);
  const { data, isLoading, isError } = useGetCourseReviewsQuery(courseId);
  const [addOrUpdateReview, { isLoading: isSaving }] =
    useAddOrUpdateReviewMutation();
  const [deleteReview, { isLoading: isDeleting }] = useDeleteReviewMutation();

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const reviews = data?.reviews || [];
  const summary = data?.summary || {
    averageRating: 0,
    totalReviews: 0,
    distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  };

  const myReview = reviews.find((r) => r.userId?._id === user?._id);
  const isCreator = user?._id && String(creatorId) === String(user._id);
  const canReview = Boolean(purchased) && !isCreator;
  const showForm = canReview && (!myReview || isEditing);

  const sortedReviews = useMemo(() => {
    const list = [...reviews];
    if (sortBy === "highest") list.sort((a, b) => b.rating - a.rating);
    else if (sortBy === "lowest") list.sort((a, b) => a.rating - b.rating);
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return list;
  }, [reviews, sortBy]);

  const startEdit = () => {
    setRating(myReview.rating);
    setComment(myReview.comment);
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setRating(0);
    setComment("");
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (rating < 1) {
      toast.error("Please select a star rating.");
      return;
    }
    if (comment.trim().length < 3) {
      toast.error("Please write a short comment.");
      return;
    }
    try {
      const res = await addOrUpdateReview({
        courseId,
        rating,
        comment: comment.trim(),
      }).unwrap();
      toast.success(res?.message || "Review saved.");
      cancelEdit();
    } catch (err) {
      toast.error(err?.data?.message || "Failed to save review.");
    }
  };

  const deleteHandler = async () => {
    if (!window.confirm("Delete your review?")) return;
    try {
      const res = await deleteReview(courseId).unwrap();
      toast.success(res?.message || "Review deleted.");
      cancelEdit();
    } catch (err) {
      toast.error(err?.data?.message || "Failed to delete review.");
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center gap-2 p-6 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading reviews...
        </CardContent>
      </Card>
    );
  }
  if (isError) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-red-600">
          Failed to load reviews.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card id="reviews">
      <CardHeader>
        <CardTitle>Ratings &amp; Reviews</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* ---------- Summary (like Amazon / Flipkart) ---------- */}
        <div className="flex flex-col sm:flex-row gap-6 sm:items-center">
          <div className="flex flex-col items-center sm:items-start min-w-[140px]">
            <span className="text-5xl font-bold">
              {summary.totalReviews ? summary.averageRating.toFixed(1) : "0.0"}
            </span>
            <StarDisplay rating={summary.averageRating} size={20} />
            <span className="mt-1 text-sm text-muted-foreground">
              {summary.totalReviews}{" "}
              {summary.totalReviews === 1 ? "rating" : "ratings"}
            </span>
          </div>
          <div className="flex-1 space-y-1.5">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = summary.distribution?.[star] || 0;
              const percent = summary.totalReviews
                ? (count / summary.totalReviews) * 100
                : 0;
              return (
                <div key={star} className="flex items-center gap-2 text-sm">
                  <span className="w-10 shrink-0">{star} ★</span>
                  <div className="h-2.5 flex-1 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <span className="w-8 shrink-0 text-right text-muted-foreground">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <Separator />

        {/* ---------- Write / edit review ---------- */}
        {showForm && (
          <form
            onSubmit={submitHandler}
            className="space-y-3 rounded-lg border p-4"
          >
            <h3 className="font-semibold">
              {isEditing ? "Edit your review" : "Rate this course"}
            </h3>
            <StarInput value={rating} onChange={setRating} />
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={1000}
              rows={4}
              placeholder="Share your experience: what did you like or dislike about this course?"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {comment.length}/1000
              </span>
              <div className="flex gap-2">
                {isEditing && (
                  <Button
                    type="button"
                    variant="outline"
                    className="cursor-pointer"
                    onClick={cancelEdit}
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  type="submit"
                  disabled={isSaving}
                  className="bg-black text-white hover:bg-zinc-800 cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                      Saving...
                    </>
                  ) : isEditing ? (
                    "Update review"
                  ) : (
                    "Submit review"
                  )}
                </Button>
              </div>
            </div>
          </form>
        )}

        {!purchased && !isCreator && (
          <p className="text-sm text-muted-foreground">
            Only students who have purchased this course can write a review.
          </p>
        )}

        {/* ---------- All reviews ---------- */}
        {reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No reviews yet.{" "}
            {canReview ? "Be the first to review this course!" : ""}
          </p>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">
                {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
              </h3>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-8 rounded-md border border-input bg-background px-2 text-sm"
              >
                <option value="newest">Newest first</option>
                <option value="highest">Highest rating</option>
                <option value="lowest">Lowest rating</option>
              </select>
            </div>

            {sortedReviews.slice(0, visibleCount).map((review) => {
              const isMine = review.userId?._id === user?._id;
              return (
                <div
                  key={review._id}
                  className="space-y-2 border-b pb-4 last:border-b-0"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage
                          src={
                            review.userId?.photoUrl ||
                            "https://github.com/shadcn.png"
                          }
                          alt={review.userId?.name}
                        />
                        <AvatarFallback>
                          {review.userId?.name?.charAt(0)?.toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">
                          {review.userId?.name || "Deleted user"}
                          {isMine && (
                            <span className="ml-2 text-xs text-blue-600 dark:text-blue-400">
                              (You)
                            </span>
                          )}
                        </p>
                        <p className="flex items-center gap-1 text-xs text-green-700 dark:text-green-400">
                          <BadgeCheck className="h-3.5 w-3.5" /> Verified
                          Purchase
                        </p>
                      </div>
                    </div>
                    {isMine && !isEditing && (
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 cursor-pointer"
                          onClick={startEdit}
                          aria-label="Edit review"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 cursor-pointer text-red-600"
                          onClick={deleteHandler}
                          disabled={isDeleting}
                          aria-label="Delete review"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <StarDisplay rating={review.rating} size={14} />
                    <span className="text-xs text-muted-foreground">
                      {new Date(review.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                      {review.updatedAt !== review.createdAt && " (edited)"}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-line break-words">
                    {review.comment}
                  </p>
                </div>
              );
            })}

            {visibleCount < sortedReviews.length && (
              <Button
                variant="outline"
                className="w-full cursor-pointer"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              >
                Show more reviews
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CourseReviews;
