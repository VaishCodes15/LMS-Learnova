import { createApi } from "@reduxjs/toolkit/query/react";
import { userLoggedIn, userLoggedOut } from "../authSlice";
import { API_URL } from "@/config";
import { baseQueryWithAuth } from "./baseQuery";

const USER_API = `${API_URL}/user/`;

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: baseQueryWithAuth(USER_API),
  endpoints: (builder) => ({
    registerUser: builder.mutation({
      query: (inputData) => ({
        url: "register",
        method: "POST",
        body: inputData,
      }),
    }),
    loginUser: builder.mutation({
      query: (inputData) => ({
        url: "login",
        method: "POST",
        body: inputData,
      }),
      async onQueryStarted(_, { queryFulfilled, dispatch }) {
        try {
          const result = await queryFulfilled;
          dispatch(userLoggedIn({ user: result.data.user }));
        } catch (err) {
          console.log(err);
        }
      },
    }),
    logoutUser: builder.mutation({
      query: () => ({
        url: "logout",
        method: "GET",
      }),
      async onQueryStarted(_, { queryFulfilled, dispatch }) {
        try {
          dispatch(userLoggedOut());
        } catch (error) {
          console.log(error);
        }
      },
    }),
    loadUser: builder.query({
      query: () => ({
        url: "profile",
        method: "GET",
      }),
      async onQueryStarted(_, { queryFulfilled, dispatch }) {
        try {
          const result = await queryFulfilled;
          dispatch(userLoggedIn({ user: result.data.user }));
        } catch (err) {
          console.log(err);
        }
      },
    }),
    verifyEmail: builder.query({
      query: (token) => ({ url: `verify-email/${token}`, method: "GET" }),
    }),
    resendVerification: builder.mutation({
      query: (email) => ({
        url: "resend-verification",
        method: "POST",
        body: { email },
      }),
    }),
    forgotPassword: builder.mutation({
      query: (email) => ({ url: "forgot-password", method: "POST", body: { email } }),
    }),
    resetPassword: builder.mutation({
      query: ({ token, password }) => ({ url: `reset-password/${token}`, method: "POST", body: { password } }),
    }),
    changePassword: builder.mutation({
      query: ({ currentPassword, newPassword }) => ({
        url: "change-password",
        method: "PUT",
        body: { currentPassword, newPassword },
      }),
    }),
    // instructor whose request was rejected applies again
    reapplyInstructor: builder.mutation({
      query: ({ expertise, portfolioUrl }) => ({
        url: "instructor/reapply",
        method: "POST",
        body: { expertise, portfolioUrl },
      }),
      async onQueryStarted(_, { queryFulfilled, dispatch }) {
        try {
          const result = await queryFulfilled;
          dispatch(userLoggedIn({ user: result.data.user }));
        } catch (err) {
          console.log(err);
        }
      },
    }),
    updateUser: builder.mutation({
      query: (formData) => ({
        url: "profile/update",
        method: "PUT",
        body: formData,
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useRegisterUserMutation,
  useLoginUserMutation,
  useLogoutUserMutation,
  useLoadUserQuery,
  useVerifyEmailQuery,
  useResendVerificationMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useUpdateUserMutation,
  useChangePasswordMutation,
  useReapplyInstructorMutation,
} = authApi;
