import { useParams } from "react-router-dom";
import { NewGroupEntry } from "components/log/NewGroupEntry";
import LogContainer from "components/log/LogContainer";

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
