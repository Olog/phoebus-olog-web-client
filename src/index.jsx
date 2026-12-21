import { createRoot } from "react-dom/client";
import { SnackbarProvider } from "notistack";
import {
  MuiThemeProvider,
  LocalizationProvider,
  ReduxProvider,
  RouterProvider
} from "./providers";
import { AppErrorBoundary } from "./components/shared/error/ErrorBoundary";
import { CustomSnackbar } from "./components/shared/CustomSnackbar";
import { WebSocketProvider } from "./providers/WebSocketProvider";

const container = document.getElementById("root");
const root = createRoot(container);
root.render(
  <AppErrorBoundary>
    <ReduxProvider>
      <MuiThemeProvider>
        <LocalizationProvider>
          <SnackbarProvider
            Components={{
              customSnackbar: CustomSnackbar
            }}
          >
            <WebSocketProvider>
              <RouterProvider />
            </WebSocketProvider>
          </SnackbarProvider>
        </LocalizationProvider>
      </MuiThemeProvider>
    </ReduxProvider>
  </AppErrorBoundary>
);
