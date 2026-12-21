import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Box, CircularProgress, Stack } from "@mui/material";
import { SearchResultSingleItem } from "./SearchResultSingleItem";
import { SearchResultGroupItem } from "@/features/search/components/SearchResultList/SearchResultGroupItem/SearchResultGroupItem";
import { getLogEntryGroupId } from "@/utils/logGroups";
import { sortByCreatedDate } from "@/utils/sortByCreatedDate";
import { useAdvancedSearch } from "@/features/search/stores/advancedSearchSlice";
import {
  incrementPageSize,
  useSearchPageParams
} from "@/features/search/stores/searchPageParamsSlice";
import { useEnhancedSearchParams } from "@/features/search/hooks/useEnhancedSearchParams";

// Keeps only the first entry of each group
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

export const SearchResultList = ({
  logs,
  isFetchingSearchResults,
  hasMoreLogs
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { searchParams, hasQuery } = useEnhancedSearchParams();

  const { groupedEntries } = useAdvancedSearch();
  const dateDescending = useSearchPageParams().sort === "down";
  const searchResultListRef = useRef(null);
  const loadMoreLogsRef = useRef(null);

  const { id: paramLogId } = useParams();
  const currentLogEntryId = Number(paramLogId);

  const [idToToggleExpand, setIdToToggleExpand] = useState(null);

  const logsWithGroupIds = useMemo(
    () =>
      logs.map((log) => ({
        ...log,
        groupId: getLogEntryGroupId(log.properties)
      })),
    [logs]
  );

  const logsWithTrimmedGroupIds = useMemo(
    () =>
      withoutRepeatedGroups(
        hasQuery
          ? logsWithGroupIds
          : logsWithGroupIds.toSorted(sortByCreatedDate(dateDescending))
      ),
    [logsWithGroupIds, dateDescending, hasQuery]
  );

  const visibleLogs = groupedEntries
    ? logsWithTrimmedGroupIds
    : logsWithGroupIds;

  const navigateToEntry = (logId) => {
    navigate(`/logs/${logId}${location.search}`);
  };

  const selectSibling = (sibling) => {
    if ((sibling?.id ?? "").includes("search-result-log")) {
      navigateToEntry(sibling.getAttribute("data-id"));
      sibling.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      selectSibling(e?.target?.nextElementSibling);
    }

    if (e.key === "ArrowUp") {
      selectSibling(e?.target?.previousElementSibling);
    }

    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      setIdToToggleExpand(currentLogEntryId);
    }
  };

  useEffect(() => {
    searchResultListRef.current?.scrollTo({ top: 0 });
  }, [searchParams]);

  useEffect(() => {
    // Infinite scrolling with IntersectionObserver. Recreated after each
    // fetch, so it fires again if the sentinel is still within range.
    if (
      hasMoreLogs &&
      !isFetchingSearchResults &&
      searchResultListRef.current &&
      loadMoreLogsRef.current
    ) {
      const target = loadMoreLogsRef.current;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              dispatch(incrementPageSize());
            }
          });
        },
        {
          root: searchResultListRef.current,
          rootMargin: "800px",
          threshold: 0
        }
      );

      observer.observe(target);
      return () => {
        observer.unobserve(target);
      };
    }
  }, [
    searchResultListRef,
    loadMoreLogsRef,
    dispatch,
    hasMoreLogs,
    isFetchingSearchResults
  ]);

  return (
    <Stack
      ref={searchResultListRef}
      flex={2}
      px={0}
      overflow="auto"
      id="searchResultList"
      className="SearchResultList"
    >
      {visibleLogs.map((log) =>
        groupedEntries && log.groupId ? (
          <SearchResultGroupItem
            key={log.id}
            log={log}
            dateDescending={dateDescending}
            onClick={navigateToEntry}
            handleKeyDown={handleKeyDown}
            shouldParentToggleExpand={idToToggleExpand === log.id}
            onToggleComplete={() => setIdToToggleExpand(null)}
          />
        ) : (
          <SearchResultSingleItem
            key={log.id}
            log={log}
            selected={`${currentLogEntryId}` === `${log.id}`}
            onClick={navigateToEntry}
            handleKeyDown={handleKeyDown}
          />
        )
      )}
      <Box ref={loadMoreLogsRef}>
        {isFetchingSearchResults && (
          <Box
            display="flex"
            justifyContent="center"
            py={1.25}
          >
            <CircularProgress
              size="1.5rem"
              sx={{ color: "#757575" }}
            />
          </Box>
        )}
      </Box>
    </Stack>
  );
};
