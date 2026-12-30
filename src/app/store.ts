import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import authReducer from "@/features/auth/authSlice";
import { adminAuthApi } from "@/api/adminAuthApi";
import { dashboardApi } from "@/api/dashboardApi";
import { nexaApi } from "@/api/nexaApi";        // ← ADD

import { musicApi } from "@/api/musicApi";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [adminAuthApi.reducerPath]: adminAuthApi.reducer,
    [dashboardApi.reducerPath]: dashboardApi.reducer,
    [musicApi.reducerPath]: musicApi.reducer,
    [nexaApi.reducerPath]: nexaApi.reducer,     // ← ADD
  },
  middleware: (getDefault) =>
    getDefault()
      .concat(adminAuthApi.middleware)
      .concat(dashboardApi.middleware)
      .concat(musicApi.middleware)
      .concat(nexaApi.middleware),              // ← ADD
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;