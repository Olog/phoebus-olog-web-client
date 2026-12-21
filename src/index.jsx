import { createRoot } from "react-dom/client";
import { SnackbarProvider } from "notistack";
import MuiThemeProvider from "@/app/providers/MuiThemeProvider";
import LocalizationProvider from "@/app/providers/LocalizationProvider";
import ReduxProvider from "@/app/providers/ReduxProvider";
import RouterProvider from "@/app/router";
import { AppErrorBoundary } from "@/components/errors/ErrorBoundary";
import { CustomSnackbar } from "@/components/CustomSnackbar";
import { WebSocketProvider } from "@/lib/WebSocketProvider";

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
