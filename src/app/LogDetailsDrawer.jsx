import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Box, Drawer, IconButton } from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { LogDetailsContainer } from "@/features/logs/components/LogDetails/LogDetailsContainer";
import { BackButton } from "@/components/BackButton";
import { useSiblingEntries } from "@/features/search/hooks/useSiblingEntries";

const getListItem = (id) => document.getElementById(`search-result-log-${id}`);

export const LogDetailsDrawer = ({ id, dateDescending }) => {
  const navigate = useNavigate();
  const { search, state } = useLocation();

  const [shownId, setShownId] = useState(id);
  if (id && id !== shownId) {
    setShownId(id);
  }

  const { previousId, nextId } = useSiblingEntries(shownId);

  const backToList = () => {
    if (state?.fromList) {
      navigate(-1);
    } else {
      navigate(`/${search}`, { replace: true });
    }
  };

  const goToEntry = (entryId) => {
    navigate(`/logs/${entryId}${search}`, { replace: true, state });
    getListItem(entryId)?.scrollIntoView({ block: "center" });
  };

  return (
    <Drawer
      anchor="right"
      open={Boolean(id)}
      onClose={backToList}
      disableRestoreFocus
      slotProps={{
        transition: {
          onExited: () => getListItem(shownId)?.focus({ preventScroll: true })
        },
        paper: { "aria-label": "Log entry", sx: { width: "100%" } }
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          flexShrink: 0,
          px: 1,
          py: 0.5,
          borderBottom: 1,
          borderColor: "neutral.divider"
        }}
      >
        <BackButton onClick={backToList} />
        <IconButton
          aria-label="Previous entry"
          disabled={!previousId}
          onClick={() => goToEntry(previousId)}
          sx={{ ml: "auto" }}
        >
          <KeyboardArrowUpIcon />
        </IconButton>
        <IconButton
          aria-label="Next entry"
          disabled={!nextId}
          onClick={() => goToEntry(nextId)}
        >
          <KeyboardArrowDownIcon />
        </IconButton>
      </Box>
      <LogDetailsContainer
        id={shownId}
        dateDescending={dateDescending}
      />
    </Drawer>
  );
};
