import { Box, Divider, styled } from "@mui/material";
import { useParams } from "react-router";
import { LogDetailsContainer } from "@/features/logs/components/LogDetails/LogDetailsContainer";
import { SearchResults } from "@/features/search/components/SearchResults";
import { useSearchPageParams } from "@/features/search/stores/searchPageParamsSlice";

const ContentView = styled(Box)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "auto 1.25fr auto 2fr",
  gridTemplateRows: "1fr",
  height: "100%",
  [theme.breakpoints.down("md")]: {
    display: "flex",
    flexDirection: "column-reverse",
    height: "100%",
    width: "auto",
    minWidth: 0,
    "& > div:not(.MuiDivider-root)": {
      flex: 1
    },
    "& > .MuiDivider-root": {
      height: "auto",
      minHeight: "auto"
    }
  },
  "& > *": {
    minWidth: 0
  }
}));

export const SearchView = () => {
  const { id } = useParams();
  const dateDescending = useSearchPageParams().sort === "down";

  return (
    <Box sx={{ height: "100%" }}>
      <ContentView className="SearchView">
        <Divider
          sx={{ borderColor: "neutral.divider" }}
          orientation="vertical"
        />
        <SearchResults />
        <Divider
          sx={{ borderColor: "neutral.divider" }}
          orientation="vertical"
        />
        <LogDetailsContainer
          id={id}
          dateDescending={dateDescending}
        />
      </ContentView>
    </Box>
  );
};
