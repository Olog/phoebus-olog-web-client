import { useState } from "react";
import { Outlet } from "react-router";
import { Box, styled } from "@mui/material";
import { AppNavBar } from "./AppNavBar";
import { AdvancedSearchDrawer } from "@/features/search/components/AdvancedSearchDrawer";
import { useOnPage } from "@/hooks/useOnPage";
import { ologApi } from "@/lib/ologApi";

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

export const AppLayout = () => {
  const [advancedSearchOpen, setAdvancedSearchOpen] = useState(false);
  const { onHomePage } = useOnPage();

  ologApi.endpoints.getUser.useQuery({});

  return (
    <>
      {advancedSearchOpen && (
        <Overlay onClick={() => setAdvancedSearchOpen(false)} />
      )}
      <Box
        sx={(theme) => ({
          display: "grid",
          gridTemplateColumns: onHomePage ? "auto 2fr" : null,
          gridTemplateRows: "1fr",
          height: "100vh",
          overflow: "auto",
          [theme.breakpoints.down("md")]: {
            gridTemplateColumns: "auto",
            height: "100dvh"
          }
        })}
      >
        {onHomePage && (
          <AdvancedSearchDrawer advancedSearchOpen={advancedSearchOpen} />
        )}
        <Box
          sx={(theme) => ({
            display: "flex",
            flexFlow: "column",
            height: "100vh",
            overflow: "auto",
            "& > *": {
              minHeight: 0
            },
            [theme.breakpoints.down("md")]: {
              width: "auto",
              height: onHomePage ? "100dvh" : "auto"
            }
          })}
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
};
