import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  Typography,
  alpha,
  styled
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import LayersOutlinedIcon from "@mui/icons-material/LayersOutlined";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";
import UnfoldLessIcon from "@mui/icons-material/UnfoldLess";
import LogDetails from "./LogDetails";
import LogHeader from "./LogHeader";
import { ologApi } from "api/ologApi";
import { getLogEntryGroupId } from "components/Properties";
import { sortByCreatedDate } from "components/log/sort";
import { useSearchPageParams } from "features/searchPageParamsReducer";
import { useUser } from "features/authSlice";

const LogDetailsAccordion = styled(
  ({ log, className, refProp, handleExpand, expandedLogs }) => {
    const { id: paramLogId } = useParams();
    const isSelected = log.id === Number(paramLogId);
    const isSelectedColor = isSelected ? "#0099dc24" : "#f2f5f7";

    const isExpanded = expandedLogs.includes(log.id);
    return (
      <Accordion
        ref={refProp}
        expanded={isExpanded}
        onChange={() => handleExpand(log.id)}
        variant="outlined"
        className={className}
        square
        transitionProps={{ timeout: 0 }}
        sx={{
          "& > .MuiButtonBase-root": { padding: 0 },
          border: 0,
          opacity: !isExpanded ? 0.7 : 1,
          "-webkit-filter": !isExpanded ? "grayscale(100%)" : "none",
          "&:hover": { opacity: 1, "-webkit-filter": "none" },
          "& .MuiCollapse-root": {
            transition: "none !important"
          }
        }}
      >
        <AccordionSummary
          aria-controls={`${log.id}-content`}
          id={`${log.id}-header`}
          sx={{
            borderRadius: isExpanded ? "4px 4px 0 0" : "4px",
            bgcolor: isSelectedColor,
            display: isExpanded ? "flex" : "block",
            userSelect: "text",
            "&.Mui-expanded": {
              minHeight: 0
            },
            "& .MuiAccordionSummary-content, & .MuiAccordionSummary-content.Mui-expanded":
              {
                padding: "0",
                margin: "0"
              }
          }}
        >
          <LogHeader
            log={log}
            expanded={isExpanded}
            hideNewGroupEntry
          />
        </AccordionSummary>
        <AccordionDetails
          sx={{
            padding: 0,
            borderWidth: "0 2px 2px 2px",
            borderStyle: "solid",
            borderColor: isSelectedColor,
            borderRadius: "0 0 4px 4px"
          }}
        >
          <LogDetails log={log} />
        </AccordionDetails>
      </Accordion>
    );
  }
)({
  margin: "0 0 10px 0",
  borderRadius: "4px",
  "&.Mui-expanded": {
    margin: "0 0 10px 0"
  },
  // Get rid of the small line above the accordion
  "&:before": {
    display: "none"
  }
});

const GroupDock = ({ log, entryCount, isExpandedAll, onExpandAll }) => {
  const user = useUser();

  return (
    <Paper
      elevation={6}
      role="toolbar"
      aria-label="Group actions"
      sx={{
        position: "sticky",
        bottom: 0,
        zIndex: 1,
        my: 2,
        alignSelf: "center",
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        gap: 0.75,
        height: 44,
        pl: 2.25,
        pr: 1,
        borderRadius: "22px",
        border: 1,
        borderColor: "divider",
        whiteSpace: "nowrap"
      }}
    >
      <LayersOutlinedIcon sx={{ fontSize: 16, color: "text.secondary" }} />
      <Typography
        variant="body2"
        color="text.secondary"
        fontSize="0.8rem"
        fontWeight={500}
      >
        {entryCount} entries
      </Typography>
      <Divider
        orientation="vertical"
        flexItem
        sx={{ mx: 0.75, my: "13px" }}
      />
      <Button
        startIcon={
          isExpandedAll ? (
            <UnfoldLessIcon sx={{ width: "16px" }} />
          ) : (
            <UnfoldMoreIcon sx={{ width: "16px" }} />
          )
        }
        sx={{ color: "primary.dark", fontWeight: 500 }}
        onClick={onExpandAll}
      >
        <Box
          component="span"
          sx={{ display: "inline-grid", textAlign: "left" }}
        >
          {["Collapse all", "Expand all"].map((label, index) => (
            <Box
              key={label}
              component="span"
              sx={{
                gridArea: "1 / 1",
                visibility:
                  isExpandedAll === (index === 0) ? "visible" : "hidden"
              }}
            >
              {label}
            </Box>
          ))}
        </Box>
      </Button>
      {user && (
        <Button
          component={Link}
          to={`/logs/${log.id}/reply`}
          startIcon={<AddIcon sx={{ width: "16px" }} />}
          sx={{
            height: 28,
            pl: 1.25,
            pr: 1.5,
            borderRadius: "14px",
            color: "primary.dark",
            fontWeight: 500,
            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.15),
            "&:hover": {
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.25)
            },
            "& .MuiButton-startIcon": { mr: 0.5 }
          }}
        >
          New group entry
        </Button>
      )}
    </Paper>
  );
};

const LogGroupDetails = ({ log }) => {
  const [parentRef, setParentRef] = useState(null);
  const [logRef, setLogRef] = useState(null);
  const { id: paramLogId } = useParams();
  // fetch any groups/conversations
  const groupId = getLogEntryGroupId(log.properties);
  const {
    data: groupEntries = [],
    isLoading: groupEntriesLoading,
    error: groupEntriesError
  } = ologApi.endpoints.getLogGroup.useQuery({ groupId });

  const dateDescending = useSearchPageParams().sort === "down";
  const [expandedLogs, setExpandedLogs] = useState([]);

  const sortedGroupEntries = useMemo(() => {
    return [log, ...groupEntries.filter((it) => it.id !== log.id)].toSorted(
      sortByCreatedDate(dateDescending)
    );
  }, [dateDescending, log, groupEntries]);

  const isExpandedAll = useMemo(
    () => expandedLogs.length === sortedGroupEntries.length,
    [expandedLogs, sortedGroupEntries]
  );

  useEffect(() => {
    if (parentRef && logRef) {
      setTimeout(() => {
        const y =
          logRef.getBoundingClientRect().top +
          parentRef.scrollTop -
          parentRef.getBoundingClientRect().top -
          40;
        parentRef.scrollTo({
          top: y,
          behavior: "smooth"
        });
      }, 0.1);
    }
  }, [parentRef, logRef]);

  useEffect(() => {
    setExpandedLogs((prev) => {
      const numericParamLogId = Number(paramLogId);
      const currentIsExpandedAll = prev.length === sortedGroupEntries.length;
      return currentIsExpandedAll
        ? [...prev, numericParamLogId]
        : [numericParamLogId];
    });
  }, [paramLogId, sortedGroupEntries.length]);

  const handleExpandAll = () => {
    setExpandedLogs(() =>
      !isExpandedAll ? sortedGroupEntries.map((logItem) => logItem.id) : []
    );
  };

  const handleExpand = (logId) => {
    setExpandedLogs((prev) =>
      prev.includes(logId)
        ? prev.filter((id) => id !== logId)
        : [...prev, logId]
    );
  };

  const handleParentRef = (node) => {
    if (node) {
      setParentRef(node);
    }
  };

  const handleLogRef = (node, sortedLogId) => {
    if (node && sortedLogId === Number(paramLogId)) {
      setLogRef(node);
    }
  };

  if (groupEntriesLoading) {
    return <CircularProgress />;
  }

  if (groupEntriesError) {
    console.error(
      `Unable to fetch group entries for log ${log.id}`,
      groupEntriesError
    );
    return (
      <Alert color="error">
        Unable to fetch group entries, {groupEntriesError.code}:{" "}
        {groupEntriesError.message}
      </Alert>
    );
  }

  // group view
  if (groupEntries?.length > 0) {
    return (
      <Stack
        ref={handleParentRef}
        sx={{
          overflow: "auto",
          padding: "10px 15px 18px 15px",
          position: "relative"
        }}
      >
        {sortedGroupEntries.map((sortedLog) => (
          <LogDetailsAccordion
            refProp={(node) => handleLogRef(node, sortedLog?.id)}
            log={sortedLog}
            key={`current-${log.id}-accordion-${sortedLog.id}`}
            expandedLogs={expandedLogs}
            handleExpand={handleExpand}
          />
        ))}
        <GroupDock
          log={log}
          entryCount={sortedGroupEntries.length}
          isExpandedAll={isExpandedAll}
          onExpandAll={handleExpandAll}
        />
      </Stack>
    );
  }

  // single entry view
  return (
    <Stack
      sx={{
        height: "100%",
        overflow: "auto",
        padding: "10px 15px 0 15px"
      }}
    >
      <Box sx={{ border: "2px solid transparent", borderRadius: "4px" }}>
        <Box
          borderRadius="4px"
          bgcolor="#f2f5f7"
        >
          <LogHeader
            log={log}
            expanded
          />
        </Box>
        <LogDetails log={log} />
      </Box>
    </Stack>
  );
};

export default LogGroupDetails;
