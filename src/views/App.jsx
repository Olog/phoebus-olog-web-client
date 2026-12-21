import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Box, styled } from "@mui/material";
import { AdvancedSearchDrawer } from "../components/search/AdvancedSearchDrawer";
import { useOnPage } from "../hooks/onPage";
import { AppNavBar } from "src/components/AppNavBar";
import { theme } from "src/config/theme";
import { ologApi } from "src/api/ologApi";

const Overlay = styled("div")(({ theme }) => ({
  [theme.breakpoints.down("md")]: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    zIndex: 2
  }
}));

const App = styled(({ className }) => {
  const [advancedSearchOpen, setAdvancedSearchOpen] = useState(false);
  const { onHomePage } = useOnPage();

  ologApi.endpoints.getUser.useQuery({});

  return (
    <>
      {advancedSearchOpen && (
        <Overlay onClick={() => setAdvancedSearchOpen(false)} />
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: onHomePage ? "auto 2fr" : null,
          gridTemplateRows: "1fr",
          height: "100vh",
          overflow: "auto",
          transition: "",
          [theme.breakpoints.down("md")]: {
            gridTemplateColumns: "auto"
          }
        }}
      >
        {onHomePage && (
          <AdvancedSearchDrawer advancedSearchOpen={advancedSearchOpen} />
        )}
        <Box
          className={className}
          sx={{
            display: "flex",
            flexFlow: "column",
            height: "100vh",
            overflow: "auto",
            [theme.breakpoints.down("md")]: {
              width: "auto",
              height: "auto"
            }
          }}
        >
          <AppNavBar
            advancedSearchOpen={advancedSearchOpen}
            setAdvancedSearchOpen={setAdvancedSearchOpen}
          />
          <Outlet />
        </Box>
      </Box>
    </>
  );
})({
  "& > *": {
    minHeight: 0
  }
});
export default App;
