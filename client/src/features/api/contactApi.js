import { createApi } from "@reduxjs/toolkit/query/react";
import { API_URL } from "@/config";
import { baseQueryWithAuth } from "./baseQuery";

const CONTACT_API = `${API_URL}/contact`;

export const contactApi = createApi({
  reducerPath: "contactApi",
  baseQuery: baseQueryWithAuth(CONTACT_API),
  endpoints: (builder) => ({
    sendContactMessage: builder.mutation({
      query: (formData) => ({ url: "/", method: "POST", body: formData }),
    }),
  }),
});

export const { useSendContactMessageMutation } = contactApi;
