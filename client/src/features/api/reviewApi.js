import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { courseApi } from "./courseApi";
import { purchaseApi } from "./purchaseApi";
import { API_URL } from "@/config";

const REVIEW_API = `${API_URL}/review`;

// after a review changes, refresh course cards (Home) and course detail rating
const refreshCourseRatings = async (_, { dispatch, queryFulfilled }) => {
  try {
    await queryFulfilled;
    dispatch(courseApi.util.invalidateTags(["Refetch_Published_Course"]));
    dispatch(purchaseApi.util.invalidateTags(["Course_Detail"]));
  } catch (err) {
    console.log(err);
  }
};

export const reviewApi = createApi({
  reducerPath: "reviewApi",
  tagTypes: ["Course_Reviews"],
  baseQuery: fetchBaseQuery({ baseUrl: REVIEW_API, credentials: "include" }),
  endpoints: (builder) => ({
    getCourseReviews: builder.query({
      query: (courseId) => ({ url: `/${courseId}`, method: "GET" }),
      providesTags: (result, error, courseId) => [
        { type: "Course_Reviews", id: courseId },
      ],
    }),
    addOrUpdateReview: builder.mutation({
      query: ({ courseId, rating, comment }) => ({
        url: `/${courseId}`,
        method: "POST",
        body: { rating, comment },
      }),
      invalidatesTags: (result, error, { courseId }) => [
        { type: "Course_Reviews", id: courseId },
      ],
      onQueryStarted: refreshCourseRatings,
    }),
    deleteReview: builder.mutation({
      query: (courseId) => ({ url: `/${courseId}`, method: "DELETE" }),
      invalidatesTags: (result, error, courseId) => [
        { type: "Course_Reviews", id: courseId },
      ],
      onQueryStarted: refreshCourseRatings,
    }),
  }),
});

export const {
  useGetCourseReviewsQuery,
  useAddOrUpdateReviewMutation,
  useDeleteReviewMutation,
} = reviewApi;
