import { configureStore } from "@reduxjs/toolkit";
import { advancedSearchReducer } from "@/features/search/stores/advancedSearchSlice";
import { searchPageParamsReducer } from "@/features/search/stores/searchPageParamsSlice";
import { authReducer } from "@/lib/auth";
import { ologApi } from "@/lib/ologApi";

export const store = configureStore({
  reducer: {
    searchPageParams: searchPageParamsReducer,
    advancedSearch: advancedSearchReducer,
    [ologApi.reducerPath]: ologApi.reducer,
    auth: authReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(ologApi.middleware)
});
