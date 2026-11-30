import { createApi } from "@reduxjs/toolkit/query/react";
import { API_URL } from "@/config";
import { baseQueryWithAuth } from "./baseQuery";

const COURSE_PROGRESS_API = `${API_URL}/progress`;

export const courseProgressApi = createApi({
  reducerPath: "courseProgressApi",
  tagTypes: ["My_Learning_Progress"],
  baseQuery: baseQueryWithAuth(COURSE_PROGRESS_API),
  endpoints: (builder) => ({
    getCourseProgress: builder.query({
      query: (courseId) => ({
        url: `/${courseId}`,
        method: "GET",
      }),
      keepUnusedDataFor: 0, // always fresh when opening a course
    }),
    // progress bars on My Learning
    getMyLearningProgress: builder.query({
      query: () => ({ url: "/my-learning", method: "GET" }),
      providesTags: ["My_Learning_Progress"],
    }),
    updateLectureProgress: builder.mutation({
      query: ({courseId, lectureId}) => ({
        url: `/${courseId}/lecture/${lectureId}/view`,
        method: "POST",
      }),
      invalidatesTags: ["My_Learning_Progress"],
    }),
    // "resume where you left off"
    saveLastWatched: builder.mutation({
      query: ({ courseId, lectureId, position = 0 }) => ({
        url: `/${courseId}/lecture/${lectureId}/last-watched`,
        method: "POST",
        body: { position },
      }),
      invalidatesTags: ["My_Learning_Progress"],
    }),
    completeCourse: builder.mutation({
      query: (courseId) => ({
        url: `/${courseId}/complete`,
        method: "POST",
      }),
      invalidatesTags: ["My_Learning_Progress"],
    }),
    inCompleteCourse: builder.mutation({
      query: (courseId) => ({
        url: `/${courseId}/incomplete`,
        method: "POST",
      }),
      invalidatesTags: ["My_Learning_Progress"],
    }),
  }),
});

export const {
  useGetCourseProgressQuery,
  useGetMyLearningProgressQuery,
  useUpdateLectureProgressMutation,
  useSaveLastWatchedMutation,
  useCompleteCourseMutation,
  useInCompleteCourseMutation,
} = courseProgressApi;
