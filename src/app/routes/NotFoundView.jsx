import ServerErrorPage from "@/components/errors/ServerErrorPage";

export default function NotFoundView({ message, status, homeHref }) {
  return (
    <ServerErrorPage
      status={status}
      message={message}
      homeHref={homeHref}
    />
  );
}
