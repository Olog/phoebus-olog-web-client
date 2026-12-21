import { ErrorPage } from "./ErrorPage";

const fallbackMessage = (status) =>
  status?.toString().startsWith("5")
    ? "Whoops, looks like you broke the internet!"
    : "Page not found";

// `status` is the HTTP status code (404, 503, etc)
export const ServerErrorPage = ({ message, status, homeHref }) => (
  <ErrorPage
    title={message || fallbackMessage(status)}
    subtitle={status}
    homeHref={homeHref}
  />
);
