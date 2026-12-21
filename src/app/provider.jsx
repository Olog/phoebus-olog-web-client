import { CssBaseline, ThemeProvider } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { SnackbarProvider } from "notistack";
import { Provider as ReduxProvider } from "react-redux";
import { store } from "./store";
import { CustomSnackbar } from "@/components/CustomSnackbar";
import { AppErrorBoundary } from "@/components/errors/ErrorBoundary";
import { theme } from "@/config/theme";
import { WebSocketProvider } from "@/lib/WebSocketProvider";

export const AppProvider = ({ children }) => (
  <AppErrorBoundary>
    <ReduxProvider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <SnackbarProvider Components={{ customSnackbar: CustomSnackbar }}>
            <WebSocketProvider>{children}</WebSocketProvider>
          </SnackbarProvider>
        </LocalizationProvider>
      </ThemeProvider>
    </ReduxProvider>
  </AppErrorBoundary>
);
