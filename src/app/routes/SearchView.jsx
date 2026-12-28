import { useState } from "react";
import { Box, Divider, styled } from "@mui/material";
import { useParams } from "react-router";
import { LogDetailsContainer } from "@/features/logs/components/LogDetails/LogDetailsContainer";
import { SearchResults } from "@/features/search/components/SearchResults";
import { useSearchPageParams } from "@/features/search/stores/searchPageParamsSlice";

const ContentView = styled(Box)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "auto clamp(280px, var(--list-width), 60%) auto 1fr",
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

const ResizableDivider = styled(Divider)(({ theme }) => ({
  [theme.breakpoints.up("md")]: {
    position: "relative",
    zIndex: 1,
    cursor: "col-resize",
    touchAction: "none",
    userSelect: "none",
    "&::after": {
      content: '""',
      position: "absolute",
      inset: "0 -8px 0 0"
    }
  }
}));

export const SearchView = () => {
  const { id } = useParams();
  const dateDescending = useSearchPageParams().sort === "down";
  const [listWidth, setListWidth] = useState("38%");

  const handlePointerMove = ({ currentTarget, pointerId, clientX }) => {
    if (currentTarget.hasPointerCapture(pointerId)) {
      const list = currentTarget.previousElementSibling;
      setListWidth(`${clientX - list.getBoundingClientRect().left}px`);
    }
  };

  return (
    <Box sx={{ height: "100%" }}>
      <ContentView
        className="SearchView"
        style={{ "--list-width": listWidth }}
      >
        <Divider
          sx={{ borderColor: "neutral.divider" }}
          orientation="vertical"
        />
        <SearchResults />
        <ResizableDivider
          sx={{ borderColor: "neutral.divider" }}
          orientation="vertical"
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={handlePointerMove}
        />
        <LogDetailsContainer
          id={id}
          dateDescending={dateDescending}
        />
      </ContentView>
    </Box>
  );
};
