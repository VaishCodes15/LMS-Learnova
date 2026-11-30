import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { API_URL } from "@/config";

const COURSE_PURCHASE_API = `${API_URL}/purchase`;

export const purchaseApi = createApi({
  reducerPath: "purchaseApi",
  tagTypes: ["Course_Detail", "Purchased_Courses"],
  baseQuery: fetchBaseQuery({
    baseUrl: COURSE_PURCHASE_API,
    credentials: "include",
  }),
  endpoints: (builder) => ({
    createCheckoutSession: builder.mutation({
      query: (courseId) => ({
        url: "/checkout/create-checkout-session",
        method: "POST",
        body: { courseId },
      }),
      invalidatesTags: ["Course_Detail", "Purchased_Courses"],
    }),
    getCourseDetailWithStatus: builder.query({
      query: (courseId) => ({
        url: `/course/${courseId}/detail-with-status`,
        method: "GET",
      }),
      providesTags: ["Course_Detail"],
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
    }),
    verifyPaymentSession: builder.mutation({
      query: (sessionId) => ({
        url: `/verify-session/${sessionId}`,
        method: "GET",
      }),
      invalidatesTags: ["Course_Detail", "Purchased_Courses"],
    }),
    enrollFreeCourse: builder.mutation({
      query: (courseId) => ({
        url: `/enroll-free/${courseId}`,
        method: "POST",
      }),
      invalidatesTags: ["Course_Detail", "Purchased_Courses"],
    }),
    getPurchasedCourses: builder.query({
      query: () => ({
        url: `/`,
        method: "GET",
      }),
      providesTags: ["Purchased_Courses"],
      refetchOnMountOrArgChange: true,
    }),
  }),
});

export const {
  useCreateCheckoutSessionMutation,
  useGetCourseDetailWithStatusQuery,
  useVerifyPaymentSessionMutation,
  useEnrollFreeCourseMutation,
  useGetPurchasedCoursesQuery,
} = purchaseApi;
