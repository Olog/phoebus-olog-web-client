import { Stack, Typography } from "@mui/material";
import LogGroupDetails from "./LogGroupDetails";
import LogContainer from "@/features/logs/components/LogContainer";

const LogDetailsContainer = ({ id }) => {
  if (id) {
    return (
      <LogContainer
        id={id}
        renderLog={({ log }) => <LogGroupDetails log={log} />}
      />
    );
  }

  return (
    <Stack p={4}>
      <Typography>Select a log to view its details</Typography>
    </Stack>
  );
};

export default LogDetailsContainer;
