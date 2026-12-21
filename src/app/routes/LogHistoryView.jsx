import { useParams } from "react-router-dom";
import { LogHistoryContainer } from "@/features/logs/components/LogHistory/LogHistoryContainer";

export const LogHistoryView = () => {
  const { id } = useParams();

  return <LogHistoryContainer {...{ id }} />;
};
