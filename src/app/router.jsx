import {
  createBrowserRouter,
  RouterProvider as ReactRouterDomRouterProvider
} from "react-router-dom";
import App from "./AppLayout";
import SearchView from "@/app/routes/SearchView";
import { AppErrorBoundary } from "@/components/errors/ErrorBoundary";
import CreateLogView from "@/app/routes/CreateLogView";
import EditLogView from "@/app/routes/EditLogView";
import { HelpView } from "@/app/routes/HelpView";
import LogHistoryView from "@/app/routes/LogHistoryView";
import NotFoundView from "@/app/routes/NotFoundView";
import NewGroupEntryView from "@/app/routes/NewGroupEntryView";

export const routes = [
  {
    path: "/",
    element: <App />,
    errorElement: <AppErrorBoundary />,
    children: [
      {
        path: "",
        element: <SearchView />
      },
      {
        path: "logs/",
        element: <SearchView />
      },
      {
        path: "logs/:id",
        element: <SearchView />
      },
      {
        path: "logs/create",
        element: <CreateLogView />
      },
      {
        path: "logs/:id/new-group-entry",
        element: <NewGroupEntryView />
      },
      {
        path: "logs/:id/edit",
        element: <EditLogView />
      },
      {
        path: "logs/:id/history",
        element: <LogHistoryView />
      },
      {
        path: "help",
        element: <HelpView />
      },
      {
        path: "*",
        element: <NotFoundView homeHref="/" />
      }
    ]
  }
];

const router = createBrowserRouter(routes, {
  basename: import.meta.env.BASE_URL // Built-in Vite env derived from base in vite.config.ts aka VITE_APP_PUBLIC_PATH
});

const RouterProvider = () => {
  return <ReactRouterDomRouterProvider router={router} />;
};
export default RouterProvider;
