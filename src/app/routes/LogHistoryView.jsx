import { useParams } from "react-router-dom";
import LogHistoryContainer from "@/features/logs/components/LogHistory/LogHistoryContainer";

const LogHistoryView = () => {
  const { id } = useParams();

  return <LogHistoryContainer {...{ id }} />;
};
export default LogHistoryView;
