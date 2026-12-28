import { useEnhancedSearchParams } from "./useEnhancedSearchParams";
import { useAdvancedSearch } from "@/features/search/stores/advancedSearchSlice";
import { useSearchPageParams } from "@/features/search/stores/searchPageParamsSlice";
import { getLogEntryGroupId } from "@/utils/logGroups";
import { sortByCreatedDate } from "@/utils/sortByCreatedDate";

const withoutRepeatedGroups = (logs) => {
  const visitedGroups = new Set();
  return logs.filter(({ groupId }) => {
    if (groupId && visitedGroups.has(groupId)) {
      return false;
    }
    visitedGroups.add(groupId);
    return true;
  });
};

export const useVisibleLogs = (logs) => {
  const { hasQuery } = useEnhancedSearchParams();
  const { groupedEntries } = useAdvancedSearch();
  const dateDescending = useSearchPageParams().sort === "down";

  const logsWithGroupIds = logs.map((log) => ({
    ...log,
    groupId: getLogEntryGroupId(log.properties)
  }));

  if (!groupedEntries) {
    return logsWithGroupIds;
  }

  return withoutRepeatedGroups(
    hasQuery
      ? logsWithGroupIds
      : logsWithGroupIds.toSorted(sortByCreatedDate(dateDescending))
  );
};
