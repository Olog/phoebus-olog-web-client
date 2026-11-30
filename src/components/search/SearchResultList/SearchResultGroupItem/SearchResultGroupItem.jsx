import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, LinearProgress, styled } from "@mui/material";
import { GroupToggle } from "./GroupToggle";
import { TimelineMarker } from "./Timeline";
import { SearchResultSingleItem } from "..";
import { getLogEntryGroupId } from "components/Properties";
import { ologApi } from "api/ologApi";
import { sortByCreatedDate } from "src/components/log/sort";
import { useEnhancedSearchParams } from "src/hooks/useEnhancedSearchParams";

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

    const { data: groupOfLogs, isLoading: repliesLoading } =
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
        {repliesLoading && (
          <Box
            px={8}
            py={2}
          >
            <LinearProgress sx={{ height: "4px", width: "100%" }} />
          </Box>
        )}
        {expanded &&
          nestedLogs?.map((reply) => (
            <SearchResultSingleItem
              key={reply.id}
              log={reply}
              selected={currentLogEntryId === reply.id}
              onClick={onClick}
              isNestedReply
              margin={
                <TimelineMarker
                  isOriginal={reply.id === originalLogId}
                  isLast={reply === lastNestedLog}
                />
              }
              insetDivider={reply !== lastNestedLog}
              handleKeyDown={handleKeyDown}
            />
          ))}
      </>
    );
  }
)({});
