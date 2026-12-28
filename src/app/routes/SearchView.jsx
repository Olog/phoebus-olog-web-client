import { Box, Divider, Fab, styled } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { Link as RouterLink, useParams } from "react-router";
import { LogDetailsContainer } from "@/features/logs/components/LogDetails/LogDetailsContainer";
import { LogDetailsDrawer } from "@/app/LogDetailsDrawer";
import { SearchResults } from "@/features/search/components/SearchResults";
import { useSearchPageParams } from "@/features/search/stores/searchPageParamsSlice";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useUser } from "@/lib/auth";

const ContentView = styled(Box)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "auto 1.25fr auto 2fr",
  gridTemplateRows: "1fr",
  height: "100%",
  [theme.breakpoints.down("md")]: {
    display: "flex",
    flexDirection: "column",
    "& > .SearchResultList": {
      flex: 1
    }
  },
  "& > *": {
    minWidth: 0
  }
}));

const PaneDivider = () => (
  <Divider
    sx={{ borderColor: "neutral.divider" }}
    orientation="vertical"
  />
);

export const SearchView = () => {
  const { id } = useParams();
  const dateDescending = useSearchPageParams().sort === "down";
  const isMobile = useIsMobile();
  const showNewEntryFab = Boolean(useUser()) && isMobile;

  return (
    <Box sx={{ height: "100%" }}>
      <ContentView
        className="SearchView"
        sx={{ "& #searchResultList": { pb: showNewEntryFab ? 11 : 0 } }}
      >
        {!isMobile && <PaneDivider />}
        <SearchResults />
        {!isMobile && <PaneDivider />}
        {isMobile ? (
          <LogDetailsDrawer
            id={id}
            dateDescending={dateDescending}
          />
        ) : (
          <LogDetailsContainer
            id={id}
            dateDescending={dateDescending}
          />
        )}
      </ContentView>
      {showNewEntryFab && (
        <Fab
          component={RouterLink}
          to="/logs/create"
          color="primary"
          aria-label="New entry"
          sx={{ position: "fixed", right: 16, bottom: 16, zIndex: 1 }}
        >
          <AddIcon />
        </Fab>
      )}
    </Box>
  );
};
