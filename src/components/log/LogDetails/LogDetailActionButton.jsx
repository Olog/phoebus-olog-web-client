import { Stack, alpha } from "@mui/material";
import { ContextMenu } from "./ContextMenu";
import NewGroupEntryButton from "./NewGroupEntryButton";
import { useUser } from "features/authSlice";

const LogDetailActionButton = ({ log, hideNewGroupEntry }) => {
  const user = useUser();

  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={1}
      onClick={(e) => e.stopPropagation()}
    >
      {user && !hideNewGroupEntry && (
        <NewGroupEntryButton
          log={log}
          sx={({ palette }) => ({
            bgcolor: alpha(palette.primary.main, 0.12),
            "&:hover": { bgcolor: alpha(palette.primary.main, 0.25) }
          })}
        />
      )}
      {user && <ContextMenu log={log} />}
    </Stack>
  );
};

export default LogDetailActionButton;
