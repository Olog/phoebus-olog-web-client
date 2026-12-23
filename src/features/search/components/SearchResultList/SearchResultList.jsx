import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router";
import { useDispatch } from "react-redux";
import { Box, CircularProgress, Stack, Typography } from "@mui/material";
import { SearchResultSingleItem } from "./SearchResultSingleItem";
import { SearchResultGroupItem } from "@/features/search/components/SearchResultList/SearchResultGroupItem/SearchResultGroupItem";
import { getLogEntryGroupId } from "@/utils/logGroups";
import { sortByCreatedDate } from "@/utils/sortByCreatedDate";
import { getDateBucket } from "@/utils/humanDate";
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

const DateDivider = ({ label }) => (
  <Typography
    variant="overline"
    component="div"
    sx={{
      pl: (theme) => `calc(${theme.spacing(0.5)} + 34px)`,
      pr: 1.5,
      fontSize: "0.65rem",
      lineHeight: 1.8,
      fontWeight: "bold",
      position: "sticky",
      top: 0,
      zIndex: 1,
      color: "neutral.mutedText",
      bgcolor: "neutral.surface",
      borderBottom: (theme) => `1px solid ${theme.palette.neutral.border}`
    }}
  >
    {label}
  </Typography>
);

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

  const showDateDividers = !hasQuery;

  const navigateToEntry = (logId) => {
    navigate(`/logs/${logId}${location.search}`);
  };

  const selectSibling = (start, direction) => {
    let sibling = start;
    while (sibling && !sibling.id.includes("search-result-log")) {
      sibling = sibling[direction];
    }
    if (sibling) {
      navigateToEntry(sibling.getAttribute("data-id"));
      sibling.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      selectSibling(e?.target?.nextElementSibling, "nextElementSibling");
    }

    if (e.key === "ArrowUp") {
      selectSibling(
        e?.target?.previousElementSibling,
        "previousElementSibling"
      );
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
      id="searchResultList"
      className="SearchResultList"
      sx={{
        flex: 2,
        px: 0,
        overflow: "auto"
      }}
    >
      {visibleLogs.map((log, index) => {
        const bucket = showDateDividers && getDateBucket(log.createdDate);
        const showDivider =
          bucket &&
          (index === 0 ||
            bucket !== getDateBucket(visibleLogs[index - 1].createdDate));
        const item =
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
          );
        return (
          <Fragment key={log.id}>
            {showDivider && <DateDivider label={bucket} />}
            {item}
          </Fragment>
        );
      })}
      <Box ref={loadMoreLogsRef}>
        {isFetchingSearchResults && (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              py: 1.25
            }}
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
