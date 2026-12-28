import { useMediaQuery } from "@mui/material";

export const useIsMobile = () =>
  useMediaQuery((theme) => theme.breakpoints.down("md"));
