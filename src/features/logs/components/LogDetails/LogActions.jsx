import { Stack, alpha } from "@mui/material";
import { ContextMenu } from "./ContextMenu";
import { NewGroupEntryButton } from "./NewGroupEntryButton";
import { useUser } from "@/lib/auth";

export const LogActions = ({ log, hideNewGroupEntry }) => {
  const user = useUser();

  return (
    <Stack
      direction="row"
      onClick={(e) => e.stopPropagation()}
      sx={{
        alignItems: "center",
        gap: 1
      }}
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
