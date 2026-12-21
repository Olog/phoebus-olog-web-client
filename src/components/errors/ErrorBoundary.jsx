import { Button } from "@mui/material";
import { useCallback, useEffect } from "react";
import { ErrorBoundary, useErrorBoundary } from "react-error-boundary";
import { ErrorPage } from "./ErrorPage";

const ReturnHomeButton = ({ resetErrorBoundary }) => (
  <Button
    variant="contained"
    onClick={resetErrorBoundary}
    aria-label="Reload Page and navigate home"
  >
    Return to Home
  </Button>
);

const ErrorFallback = ({ error, resetErrorBoundary }) => {
  console.error("AwSnap", error);

  return (
    <ErrorPage
      title="Whoops! Something went wrong"
      titleProps={{ component: "h1", variant: "h2" }}
      details={error.stack}
      // Navigation doesn't work once the boundary is breached, so the
      // secondary action resets the boundary instead of linking home
      SecondaryActionComponent={
        <ReturnHomeButton resetErrorBoundary={resetErrorBoundary} />
      }
    />
  );
};

const WindowErrorRedirect = ({ children }) => {
  const { showBoundary } = useErrorBoundary();

  const onError = useCallback(
    (event) => {
      showBoundary(event.error ?? event.reason);
    },
    [showBoundary]
  );

  useEffect(() => {
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onError);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onError);
    };
  }, [onError]);

  return children;
};

export const AppErrorBoundary = ({ children }) => (
  <ErrorBoundary
    FallbackComponent={ErrorFallback}
    onReset={() => {
      window.location.href = "/";
    }}
  >
    <WindowErrorRedirect>{children}</WindowErrorRedirect>
  </ErrorBoundary>
);
