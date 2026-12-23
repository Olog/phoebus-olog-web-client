import { useParams } from "react-router";
import { LogHistoryContainer } from "@/features/logs/components/LogHistory/LogHistoryContainer";

export const LogHistoryView = () => {
  const { id } = useParams();

  return <LogHistoryContainer {...{ id }} />;
};
