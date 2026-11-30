import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const CONTACT_API = "http://localhost:8080/api/v1/contact";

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
