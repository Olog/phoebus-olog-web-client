import { useEnhancedSearchParams } from "./useEnhancedSearchParams";
import { useSearchPageParams } from "@/features/search/stores/searchPageParamsSlice";

export const useSearchLogsParams = () => {
  const { searchParams } = useEnhancedSearchParams();
  const searchPageParams = useSearchPageParams();

  return {
    ...searchPageParams,
    ...searchParams,
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone
  };
};
