import { configureStore } from "@reduxjs/toolkit";
import userSliceReducer from "@/lib/auth";
import advancedSearchReducer from "@/features/search/stores/advancedSearchSlice";
import searchPageParamsReducer from "@/features/search/stores/searchPageParamsSlice";
import { ologApi } from "@/lib/ologApi";

export const setupStore = (preloadedState) => {
  return configureStore({
    reducer: {
      searchPageParams: searchPageParamsReducer,
      advancedSearch: advancedSearchReducer,
      [ologApi.reducerPath]: ologApi.reducer,
      auth: userSliceReducer
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(ologApi.middleware),
    preloadedState
  });
};

export const store = setupStore({});
