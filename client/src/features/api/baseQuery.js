import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { toast } from "sonner";
import { userLoggedOut } from "../authSlice";

// Same as fetchBaseQuery, but if the login session expired (401) while the
// app still thinks the user is logged in, log them out and tell them why.
// Protected pages then redirect to /login automatically.
export const baseQueryWithAuth = (baseUrl) => {
  const rawBaseQuery = fetchBaseQuery({ baseUrl, credentials: "include" });

  return async (args, api, extraOptions) => {
    const result = await rawBaseQuery(args, api, extraOptions);

    if (result.error?.status === 401 && api.getState().auth?.isAuthenticated) {
      api.dispatch(userLoggedOut());
      toast.error("Your session has expired. Please log in again.", {
        id: "session-expired", // show only once even if many requests fail
      });
    }
    return result;
  };
};
