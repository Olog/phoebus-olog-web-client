import { useSearchLogsParams } from "./useSearchLogsParams";
import { useVisibleLogs } from "./useVisibleLogs";
import { useAdvancedSearch } from "@/features/search/stores/advancedSearchSlice";
import { ologApi } from "@/lib/ologApi";
import { getLogEntryGroupId } from "@/utils/logGroups";

const NO_LOGS = [];

export const useSiblingEntries = (id) => {
  const { groupedEntries } = useAdvancedSearch();
  const { data: searchResults } = ologApi.endpoints.searchLogs.useQueryState(
    useSearchLogsParams()
  );
  const { currentData: log } = ologApi.endpoints.getLog.useQueryState({ id });
  const visibleLogs = useVisibleLogs(searchResults?.logs ?? NO_LOGS);

  const groupId = groupedEntries && getLogEntryGroupId(log?.properties ?? []);
  const index = visibleLogs.findIndex(
    (it) => it.id === Number(id) || (groupId && it.groupId === groupId)
  );

  return {
    previousId: visibleLogs[index - 1]?.id,
    nextId: index === -1 ? undefined : visibleLogs[index + 1]?.id
  };
};
