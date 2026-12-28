import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Stack,
  IconButton,
  List,
  ListItem,
  Divider,
  Badge,
  Box,
  Tooltip
} from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router";
import LockIcon from "@mui/icons-material/Lock";
import HomeIcon from "@mui/icons-material/Home";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import HelpOutlineIcon from "@mui/icons-material/HelpOutlineOutlined";
import { useDispatch } from "react-redux";
import { InternalButtonLink } from "@/components/Link/InternalLink";
import { useShowLogin, useShowLogout, useUser } from "@/lib/auth";
import { LoginDialog } from "@/features/auth/components/LoginDialog";
import { LogoutDialog } from "@/features/auth/components/LogoutDialog";
import { SimpleSearch } from "@/features/search/components/SimpleSearch";
import { SortToggleButton } from "@/features/search/components/SortToggleButton";
import { toggleSortOrder } from "@/features/search/stores/searchPageParamsSlice";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useOnPage } from "@/hooks/useOnPage";
import { useEnhancedSearchParams } from "@/features/search/hooks/useEnhancedSearchParams";
import { customization } from "@/config/customization";

const getFieldCount = (searchParams) => {
  let fieldCount = 0;
  for (const [key, value] of Object.entries(searchParams)) {
    if (key === "query") {
      continue;
    }
    if (Array.isArray(value) && value.length > 0) {
      fieldCount += value.length;
    } else if (value) {
      fieldCount++;
    }
  }
  return fieldCount;
};

export const AppNavBar = ({ advancedSearchOpen, setAdvancedSearchOpen }) => {
  const user = useUser();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { setShowLogin } = useShowLogin();
  const { searchParams, hasQuery } = useEnhancedSearchParams();
  const { setShowLogout } = useShowLogout();
  const { onHomePage, onCreatePage } = useOnPage();
  const hasFloatingNewEntry = useIsMobile() && onHomePage;

  const toggleSort = () => {
    dispatch(toggleSortOrder());
  };

  return (
    <AppBar
      sx={{
        backgroundColor: "transparent",
        borderBottom: (theme) => `1px solid ${theme.palette.neutral.divider}`,
        color: "primary.main"
      }}
      component={"header"}
      position="static"
      elevation={0}
    >
      <Toolbar
        disableGutters
        sx={(theme) => ({
          display: "grid",
          gridTemplateColumns: onHomePage
            ? "auto 1.25fr auto 2fr"
            : "auto 1fr auto",
          gridTemplateRows: "1fr",
          height: "70px",
          [theme.breakpoints.down("md")]: {
            height: "auto",
            display: "flex",
            flexDirection: "column-reverse",
            alignItems: "flex-start",
            gap: "10px",
            padding: "10px 0",
            "& > nav": {
              width: "100%"
            },
            "& > div": {
              flexFlow: "row wrap",
              px: 2
            },
            "& > .MuiDivider-root": {
              display: "none"
            }
          }
        })}
      >
        <Divider
          sx={{ borderColor: "neutral.divider" }}
          orientation="vertical"
        />
        {onHomePage && (
          <>
            <nav
              style={{ height: "100%" }}
              aria-label="app menu"
            >
              <Stack
                sx={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  height: "100%"
                }}
              >
                <SimpleSearch />

                <Box sx={{ minWidth: "100px", flex: 1 }}>
                  <IconButton
                    sx={{
                      marginRight: "10px",
                      backgroundColor: advancedSearchOpen
                        ? "neutral.border"
                        : "inherit",
                      "&:hover": {
                        backgroundColor: advancedSearchOpen
                          ? "neutral.border"
                          : "#F5F5F5"
                      }
                    }}
                    onClick={() => setAdvancedSearchOpen((prev) => !prev)}
                  >
                    <Tooltip title="Filter">
                      <Badge
                        badgeContent={getFieldCount(searchParams)}
                        color="primary"
                      >
                        <FilterAltIcon sx={{ color: "grey.700" }} />
                      </Badge>
                    </Tooltip>
                  </IconButton>

                  <SortToggleButton
                    label="create date"
                    onClick={toggleSort}
                    disabled={hasQuery}
                  />
                </Box>
              </Stack>
            </nav>
            <Divider
              sx={{ borderColor: "neutral.divider" }}
              orientation="vertical"
            />
          </>
        )}
        <Stack
          sx={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
            height: "100%",
            px: 5
          }}
        >
          <Button
            component={RouterLink}
            onClick={() => {
              setAdvancedSearchOpen(false);
              const searchResultList =
                document.getElementById("searchResultList");
              if (searchResultList) {
                searchResultList.scrollTo({
                  top: 0,
                  behavior: "smooth"
                });
              }
            }}
            to="/"
            sx={{ padding: "8px", marginLeft: "-8px" }}
          >
            <IconButton
              sx={{
                "&:hover": { background: "transparent" },
                padding: "0 0 3px 0"
              }}
              color="inherit"
            >
              <HomeIcon titleAccess="home" />
            </IconButton>
            <Typography
              component="span"
              sx={{
                ml: 1,
                fontSize: "1.3rem"
              }}
            >
              {customization.APP_TITLE}
            </Typography>
          </Button>
          <nav aria-label="user menu">
            <List
              sx={{
                display: "flex",
                padding: "0",
                gap: "10px"
              }}
            >
              <List
                aria-label="help menu"
                sx={{
                  display: "flex"
                }}
              >
                <ListItem sx={{ padding: 0 }}>
                  <Tooltip title="Help">
                    <IconButton onClick={() => navigate("/help")}>
                      <HelpOutlineIcon
                        color="primary"
                        titleAccess="help"
                        sx={{ fontSize: "25px" }}
                      />
                    </IconButton>
                  </Tooltip>
                </ListItem>
              </List>
              {user && !onCreatePage && !hasFloatingNewEntry ? (
                <ListItem sx={{ padding: 0 }}>
                  <InternalButtonLink
                    to="/logs/create"
                    variant="contained"
                    color="primary"
                    sx={{
                      fontWeight: onCreatePage ? 400 : 600,
                      minWidth: "100px",
                      padding: "6px 15px",
                      fontSize: "0.8rem",
                      boxShadow: "none"
                    }}
                  >
                    New entry
                  </InternalButtonLink>
                </ListItem>
              ) : null}

              <ListItem sx={{ padding: "0 0 0 8px" }}>
                {user?.userName ? (
                  <Box>
                    <Button
                      onClick={() => setShowLogout(true)}
                      variant="outlined"
                      color="primary"
                    >
                      {user.userName}
                    </Button>
                  </Box>
                ) : (
                  <Button
                    onClick={() => setShowLogin(true)}
                    variant="outlined"
                    color="inherit"
                    startIcon={<LockIcon />}
                  >
                    Sign In
                  </Button>
                )}
              </ListItem>
            </List>
          </nav>
        </Stack>
        <LoginDialog />
        <LogoutDialog />
      </Toolbar>
    </AppBar>
  );
};
