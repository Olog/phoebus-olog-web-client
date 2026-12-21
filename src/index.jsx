import { createRoot } from "react-dom/client";
import { AppProvider } from "@/app/provider";
import { AppRouter } from "@/app/router";

createRoot(document.getElementById("root")).render(
  <AppProvider>
    <AppRouter />
  </AppProvider>
);
