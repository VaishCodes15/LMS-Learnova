import { combineReducers } from "@reduxjs/toolkit";
import authReducer from "../features/authSlice";
import { authApi } from "@/features/api/authApi";
import { courseApi } from "@/features/api/courseApi";
import { purchaseApi } from "@/features/api/purchaseApi";
import { courseProgressApi } from "@/features/api/courseProgressApi";
import { reviewApi } from "@/features/api/reviewApi";
import { contactApi } from "@/features/api/contactApi";
import { adminApi } from "@/features/api/adminApi";

const rootReducer = combineReducers({
  [authApi.reducerPath]: authApi.reducer,
  [courseApi.reducerPath]: courseApi.reducer,
  [purchaseApi.reducerPath]: purchaseApi.reducer,
  [courseProgressApi.reducerPath]: courseProgressApi.reducer,
  [reviewApi.reducerPath]: reviewApi.reducer,
  [contactApi.reducerPath]: contactApi.reducer,
  [adminApi.reducerPath]: adminApi.reducer,
  auth: authReducer,
});
export default rootReducer;
