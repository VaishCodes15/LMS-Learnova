import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { toast } from "sonner";
import { userLoggedOut } from "../authSlice";

// Same as fetchBaseQuery, but if the login session expired (401) or the admin
// blocked the account (403 + blocked) while the app still thinks the user is
// logged in, log them out and tell them why.
// Protected pages then redirect to /login automatically.
export const baseQueryWithAuth = (baseUrl) => {
  const rawBaseQuery = fetchBaseQuery({ baseUrl, credentials: "include" });

  return async (args, api, extraOptions) => {
    const result = await rawBaseQuery(args, api, extraOptions);

    const loggedIn = api.getState().auth?.isAuthenticated;
    if (result.error?.status === 401 && loggedIn) {
      api.dispatch(userLoggedOut());
      toast.error("Your session has expired. Please log in again.", {
        id: "session-expired", // show only once even if many requests fail
      });
    }
    // account blocked by the admin -> log out and show the reason from the server
    if (result.error?.status === 403 && result.error?.data?.blocked && loggedIn) {
      api.dispatch(userLoggedOut());
      toast.error(result.error.data.message || "Your account has been blocked.", {
        id: "account-blocked",
        duration: 8000,
      });
    }
    return result;
  };
};
