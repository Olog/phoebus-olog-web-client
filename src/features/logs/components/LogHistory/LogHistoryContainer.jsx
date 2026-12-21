import { LinearProgress } from "@mui/material";
import { LogHistory } from "./LogHistory";
import { ologApi } from "@/lib/ologApi";
import { ServerErrorPage } from "@/components/errors/ServerErrorPage";

export const LogHistoryContainer = ({ id }) => {
  const {
    data: currentLog,
    isLoading: loadingCurrentLog,
    error: currentLogError
  } = ologApi.endpoints.getLog.useQuery({ id });
  const {
    data: logHistory,
    isLoading: loadingLogHistory,
    error: logHistoryError
  } = ologApi.endpoints.getLogHistory.useQuery({ id });

  if (loadingCurrentLog || loadingLogHistory) {
    return <LinearProgress width="100%" />;
  }

  const error = currentLogError ?? logHistoryError;
  if (error) {
    return <ServerErrorPage status={error?.code} />;
  }

  return <LogHistory {...{ currentLog, logHistory }} />;
};
