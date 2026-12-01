import { createApi } from "@reduxjs/toolkit/query/react";
import { API_URL } from "@/config";
import { baseQueryWithAuth } from "./baseQuery";

// Everything the Admin Panel needs (all routes are admin-only on the server)
export const adminApi = createApi({
  reducerPath: "adminApi",
  tagTypes: ["Overview", "Instructors", "Courses", "Users", "Messages"],
  baseQuery: baseQueryWithAuth(`${API_URL}/admin`),
  endpoints: (builder) => ({
    getAdminOverview: builder.query({
      query: () => "/overview",
      providesTags: ["Overview"],
    }),

    // ---------- instructor verification ----------
    getInstructorRequests: builder.query({
      query: (status = "pending") => `/instructors?status=${status}`,
      providesTags: ["Instructors"],
    }),
    reviewInstructor: builder.mutation({
      query: ({ userId, decision, note }) => ({
        url: `/instructors/${userId}/review`,
        method: "PATCH",
        body: { decision, note },
      }),
      invalidatesTags: ["Instructors", "Overview", "Users"],
    }),

    // ---------- course review ----------
    getAdminCourses: builder.query({
      query: (status = "pending") => `/courses?status=${status}`,
      providesTags: ["Courses"],
    }),
    getCourseForReview: builder.query({
      query: (courseId) => `/courses/${courseId}`,
      providesTags: ["Courses"],
    }),
    reviewCourse: builder.mutation({
      query: ({ courseId, decision, note }) => ({
        url: `/courses/${courseId}/review`,
        method: "PATCH",
        body: { decision, note },
      }),
      invalidatesTags: ["Courses", "Overview"],
    }),

    // ---------- users ----------
    getAdminUsers: builder.query({
      query: ({ search = "", role = "", status = "", page = 1 } = {}) =>
        `/users?search=${encodeURIComponent(search)}&role=${role}&status=${status}&page=${page}`,
      providesTags: ["Users"],
    }),
    blockUser: builder.mutation({
      query: ({ userId, reason, note }) => ({
        url: `/users/${userId}/block`,
        method: "PATCH",
        body: { reason, note },
      }),
      invalidatesTags: ["Users", "Overview", "Courses", "Instructors"],
    }),
    unblockUser: builder.mutation({
      query: ({ userId, note }) => ({
        url: `/users/${userId}/unblock`,
        method: "PATCH",
        body: { note },
      }),
      invalidatesTags: ["Users", "Overview", "Instructors"],
    }),

    // ---------- support inbox ----------
    getAdminMessages: builder.query({
      query: ({ status = "", page = 1 } = {}) => `/messages?status=${status}&page=${page}`,
      providesTags: ["Messages"],
    }),
    replyMessage: builder.mutation({
      query: ({ messageId, reply }) => ({
        url: `/messages/${messageId}/reply`,
        method: "POST",
        body: { reply },
      }),
      invalidatesTags: ["Messages", "Overview"],
    }),
    updateMessageStatus: builder.mutation({
      query: ({ messageId, status }) => ({
        url: `/messages/${messageId}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Messages", "Overview"],
    }),
  }),
});

export const {
  useGetAdminOverviewQuery,
  useGetInstructorRequestsQuery,
  useReviewInstructorMutation,
  useGetAdminCoursesQuery,
  useGetCourseForReviewQuery,
  useReviewCourseMutation,
  useGetAdminUsersQuery,
  useBlockUserMutation,
  useUnblockUserMutation,
  useGetAdminMessagesQuery,
  useReplyMessageMutation,
  useUpdateMessageStatusMutation,
} = adminApi;
