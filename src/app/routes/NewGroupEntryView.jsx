import { useParams } from "react-router-dom";
import NewGroupEntry from "@/features/log-editor/components/NewGroupEntry";
import LogContainer from "@/features/logs/components/LogContainer";

const NewGroupEntryView = () => {
  const { id } = useParams();

  return (
    <LogContainer
      id={id}
      renderLog={({ log }) => <NewGroupEntry {...{ log }} />}
    />
  );
};
export default NewGroupEntryView;
