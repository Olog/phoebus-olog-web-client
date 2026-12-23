import { Stack, Typography } from "@mui/material";
import { LogView } from "./LogView";
import { LogContainer } from "@/features/logs/components/LogContainer";

export const LogDetailsContainer = ({ id, dateDescending }) => {
  if (id) {
    return (
      <LogContainer
        id={id}
        renderLog={({ log }) => (
          <LogView
            log={log}
            dateDescending={dateDescending}
          />
        )}
      />
    );
  }

  return (
    <Stack sx={{ p: 4 }}>
      <Typography>Select a log to view its details</Typography>
    </Stack>
  );
};
