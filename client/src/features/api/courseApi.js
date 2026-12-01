import { createApi } from "@reduxjs/toolkit/query/react";
import { API_URL } from "@/config";
import { baseQueryWithAuth } from "./baseQuery";

const COURSE_API = `${API_URL}/course`;

export const courseApi = createApi({
  reducerPath: "courseApi",
  tagTypes: [
    "Refetch_Creator_Course",
    "Refetch_Lecture",
    "Refetch_Published_Course",
    "Course_Students",
  ],
  baseQuery: baseQueryWithAuth(COURSE_API),
  endpoints: (builder) => ({
    createCourse: builder.mutation({
      query: ({ courseTitle, category }) => ({
        url: "",
        method: "POST",
        body: { courseTitle, category },
      }),
      invalidatesTags: ["Refetch_Creator_Course", "Refetch_Published_Course"],
    }),
    getSearchCourses: builder.query({
      query: ({ searchQuery = "", categories = [], sortByPrice = "", page = 1, limit = 12 }) => {
        const cleanQuery = searchQuery ?? "";
        //build query string
        let queryString = `/search?query=${encodeURIComponent(searchQuery)}`;
        //append category
        if (categories && categories.length > 0) {
          const categoriesString = categories.map(encodeURIComponent).join(",");
          queryString += `&categories=${categoriesString}`;
        }

        //append sortbyprice if available
        if (sortByPrice) {
          queryString += `&sortByPrice=${encodeURIComponent(sortByPrice)}`;
        }
        //pagination
        queryString += `&page=${page}&limit=${limit}`;
        return {
          url: queryString,
          method: "GET",
        };
      },
      providesTags: ["Refetch_Published_Course"],
    }),
    // pass a number to get only the newest N courses (Home page)
    getPublishedCourse: builder.query({
      query: (limit) => ({
        url: limit ? `/published-courses?limit=${limit}` : "/published-courses",
        method: "GET",
      }),
      providesTags: ["Refetch_Published_Course"],
    }),
    getCreatorCourse: builder.query({
      query: () => ({
        url: "",
        method: "GET",
      }),
      providesTags: ["Refetch_Creator_Course"],
    }),
    editCourse: builder.mutation({
      query: ({ formData, courseId }) => ({
        url: `/${courseId}`,
        method: "PUT",
        body: formData,
      }),
      invalidatesTags: ["Refetch_Creator_Course", "Refetch_Published_Course"],
    }),
    getCourseById: builder.query({
      query: (courseId) => ({
        url: `/${courseId}`,
        method: "GET",
      }),
      providesTags: ["Refetch_Creator_Course"],
    }),
    createLecture: builder.mutation({
      query: ({ lectureTitle, courseId }) => ({
        url: `/${courseId}/lecture`,
        method: "POST",
        body: { lectureTitle },
      }),
      invalidatesTags: ["Refetch_Lecture", "Refetch_Creator_Course"],
    }),
    getCourseLecture: builder.query({
      query: (courseId) => ({
        url: `/${courseId}/lecture`,
        method: "GET",
      }),
      providesTags: ["Refetch_Lecture"],
    }),
    editLecture: builder.mutation({
      query: ({
        lectureTitle,
        videoInfo,
        isPreviewFree,
        courseId,
        lectureId,
      }) => ({
        url: `/${courseId}/lecture/${lectureId}`,
        method: "POST",
        body: { lectureTitle, videoInfo, isPreviewFree },
      }),
      invalidatesTags: ["Refetch_Lecture", "Refetch_Creator_Course"],
    }),
    removeLecture: builder.mutation({
      query: (lectureId) => ({
        url: `/lecture/${lectureId}`,
        method: "DELETE",
      }),
      invalidatesTags: [
        "Refetch_Lecture",
        "Refetch_Creator_Course",
        "Refetch_Published_Course",
      ],
    }),
    getLectureById: builder.query({
      query: (lectureId) => ({
        url: `/lecture/${lectureId}`,
        method: "GET",
      }),
      providesTags: ["Refetch_Lecture"],
    }),
    publishCourse: builder.mutation({
      query: ({ courseId, query }) => ({
        url: `/${courseId}?publish=${query}`,
        method: "PATCH",
      }),
      invalidatesTags: ["Refetch_Creator_Course","Refetch_Published_Course"],
    }),
    //remove course
    // instructor: change lecture order
    reorderLectures: builder.mutation({
      query: ({ courseId, lectureIds }) => ({
        url: `/${courseId}/lecture-order`,
        method: "PUT",
        body: { lectureIds },
      }),
      invalidatesTags: ["Refetch_Lecture", "Refetch_Creator_Course"],
    }),
    // instructor: students enrolled in a course + progress
    getCourseStudents: builder.query({
      query: (courseId) => ({ url: `/${courseId}/students`, method: "GET" }),
      providesTags: ["Course_Students"],
      keepUnusedDataFor: 0,
    }),
    removeCourse: builder.mutation({
      query: (courseId) => ({
        url: `/${courseId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Refetch_Creator_Course", "Refetch_Lecture","Refetch_Published_Course"],
    }),
  }),
});

export const {
  useCreateCourseMutation,
  useGetSearchCoursesQuery,
  useGetPublishedCourseQuery,
  useGetCreatorCourseQuery,
  useEditCourseMutation,
  useGetCourseByIdQuery,
  useRemoveCourseMutation,
  useCreateLectureMutation,
  useGetCourseLectureQuery,
  useEditLectureMutation,
  useRemoveLectureMutation,
  useGetLectureByIdQuery,
  usePublishCourseMutation,
  useReorderLecturesMutation,
  useGetCourseStudentsQuery,
} = courseApi;
