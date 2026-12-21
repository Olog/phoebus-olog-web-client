import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, LinearProgress, styled } from "@mui/material";
import { GroupToggle } from "./GroupToggle";
import { TimelineMarker } from "./Timeline";
import { SearchResultSingleItem } from "@/features/search/components/SearchResultList/SearchResultSingleItem";
import { getLogEntryGroupId } from "@/utils/logGroups";
import { ologApi } from "@/lib/ologApi";
import { sortByCreatedDate } from "@/utils/sortByCreatedDate";
import { useEnhancedSearchParams } from "@/features/search/hooks/useEnhancedSearchParams";

export const SearchResultGroupItem = styled(
  ({
    log,
    onClick = () => {},
    handleKeyDown,
    dateDescending,
    shouldParentToggleExpand,
    onToggleComplete
  }) => {
    const [expanded, setExpanded] = useState(false);
    const initialized = useRef(false);

    const { searchParams, isSearchActive } = useEnhancedSearchParams();
    const { start, end } = searchParams;

    const { id: paramLogId } = useParams();
    const currentLogEntryId = Number(paramLogId);

    const { data: groupOfLogs, isLoading: groupEntriesLoading } =
      ologApi.endpoints.getLogGroup.useQuery({
        groupId: getLogEntryGroupId(log?.properties ?? [])
      });

    const sortedGroup = groupOfLogs?.toSorted(
      sortByCreatedDate(dateDescending)
    );

    // Since we do manual grouping of logs on the FE
    // we also need to filter based on date range
    let dateFilteredGroup = sortedGroup;

    if (start) {
      dateFilteredGroup = dateFilteredGroup?.filter(
        (log) => new Date(log.createdDate) >= new Date(start)
      );
    }

    if (end) {
      dateFilteredGroup = dateFilteredGroup?.filter(
        (log) => new Date(log.createdDate) <= new Date(end)
      );
    }

    const parentLog = dateFilteredGroup?.[0];
    const nestedLogs = dateFilteredGroup?.slice(1);
    const hasNestedLogs = nestedLogs?.length > 0;
    const lastNestedLog = nestedLogs?.at(-1);
    const originalLogId = groupOfLogs?.toSorted(sortByCreatedDate(false))?.[0]
      ?.id;

    useEffect(() => {
      if (isSearchActive) {
        setExpanded(true);
      } else {
        setExpanded(false);
      }
    }, [isSearchActive, searchParams]);

    useEffect(() => {
      if (
        !initialized.current &&
        nestedLogs?.some((log) => log?.id === currentLogEntryId)
      ) {
        initialized.current = true;
        setExpanded(true);
      }
    }, [nestedLogs, currentLogEntryId]);

    useEffect(() => {
      if (shouldParentToggleExpand) {
        setExpanded((prev) => !prev);
        onToggleComplete();
      }
    }, [shouldParentToggleExpand, onToggleComplete]);

    return (
      <>
        {parentLog && (
          <SearchResultSingleItem
            log={parentLog}
            selected={currentLogEntryId === parentLog.id}
            onClick={onClick}
            margin={
              hasNestedLogs && (
                <GroupToggle
                  expanded={expanded}
                  count={dateFilteredGroup.length}
                  onToggle={() => setExpanded((prev) => !prev)}
                />
              )
            }
            insetDivider={expanded && hasNestedLogs}
            handleKeyDown={handleKeyDown}
            groupCount={hasNestedLogs ? dateFilteredGroup.length : undefined}
          />
        )}
        {groupEntriesLoading && (
          <Box
            px={8}
            py={2}
          >
            <LinearProgress sx={{ height: "4px", width: "100%" }} />
          </Box>
        )}
        {expanded &&
          nestedLogs?.map((groupEntry) => (
            <SearchResultSingleItem
              key={groupEntry.id}
              log={groupEntry}
              selected={currentLogEntryId === groupEntry.id}
              onClick={onClick}
              isGroupEntry
              margin={
                <TimelineMarker
                  isOriginal={groupEntry.id === originalLogId}
                  isLast={groupEntry === lastNestedLog}
                />
              }
              insetDivider={groupEntry !== lastNestedLog}
              handleKeyDown={handleKeyDown}
            />
          ))}
      </>
    );
  }
)({});
