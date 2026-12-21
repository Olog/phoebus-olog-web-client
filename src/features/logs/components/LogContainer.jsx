import { LinearProgress } from "@mui/material";
import { ologApi } from "@/lib/ologApi";
import ServerErrorPage from "@/components/errors/ServerErrorPage";

const LogContainer = ({ id, renderLog }) => {
  const {
    data: log,
    isLoading,
    error
  } = ologApi.endpoints.getLog.useQuery(
    { id },
    {
      refetchOnMountOrArgChange: true
    }
  );

  if (isLoading) {
    return <LinearProgress width="100%" />;
  }

  if (error) {
    if (error.status === 404) {
      return (
        <ServerErrorPage
          message={"Log not found"}
          status={error?.code}
          homeHref="/"
        />
      );
    }
    return <ServerErrorPage status={error?.code} />;
  }

  return renderLog({ log });
};
export default LogContainer;
