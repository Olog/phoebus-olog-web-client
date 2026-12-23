import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { AppLayout } from "./AppLayout";
import { EditLogView } from "@/app/routes/EditLogView";
import { HelpView } from "@/app/routes/HelpView";
import { LogHistoryView } from "@/app/routes/LogHistoryView";
import { NewGroupEntryView } from "@/app/routes/NewGroupEntryView";
import { SearchView } from "@/app/routes/SearchView";
import { AppErrorBoundary } from "@/components/errors/ErrorBoundary";
import { ServerErrorPage } from "@/components/errors/ServerErrorPage";
import { CreateLog } from "@/features/log-editor/components/CreateLog";

const router = createBrowserRouter(
  [
    {
      path: "/",
      element: <AppLayout />,
      errorElement: <AppErrorBoundary />,
      children: [
        { path: "", element: <SearchView /> },
        { path: "logs/", element: <SearchView /> },
        { path: "logs/:id", element: <SearchView /> },
        { path: "logs/create", element: <CreateLog /> },
        { path: "logs/:id/new-group-entry", element: <NewGroupEntryView /> },
        { path: "logs/:id/edit", element: <EditLogView /> },
        { path: "logs/:id/history", element: <LogHistoryView /> },
        { path: "help", element: <HelpView /> },
        { path: "*", element: <ServerErrorPage homeHref="/" /> }
      ]
    }
  ],
  // Vite derives BASE_URL from `base` in vite.config.ts (VITE_APP_PUBLIC_PATH)
  { basename: import.meta.env.BASE_URL }
);

export const AppRouter = () => <RouterProvider router={router} />;
