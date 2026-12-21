import { createSlice } from "@reduxjs/toolkit";
import { useSelector } from "react-redux";

export const defaultAdvancedSearchState = {
  groupedEntries: true,
  condensedEntries: false
};

export const advancedSearchSlice = createSlice({
  name: "advancedSearch",
  initialState: defaultAdvancedSearchState,
  reducers: {
    updateAdvancedSearch: (state, action) => ({
      ...state,
      ...action.payload
    })
  }
});

export const { updateAdvancedSearch } = advancedSearchSlice.actions;

export const useAdvancedSearch = () =>
  useSelector((state) => state.advancedSearch);

export const advancedSearchReducer = advancedSearchSlice.reducer;
