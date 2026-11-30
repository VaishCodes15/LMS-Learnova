import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { API_URL } from "@/config";

const CONTACT_API = `${API_URL}/contact`;

export const contactApi = createApi({
  reducerPath: "contactApi",
  baseQuery: fetchBaseQuery({ baseUrl: CONTACT_API, credentials: "include" }),
  endpoints: (builder) => ({
    sendContactMessage: builder.mutation({
      query: (formData) => ({ url: "/", method: "POST", body: formData }),
    }),
  }),
});

export const { useSendContactMessageMutation } = contactApi;
