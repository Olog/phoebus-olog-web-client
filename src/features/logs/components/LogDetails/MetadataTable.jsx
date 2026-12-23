import { Box, Stack, Typography } from "@mui/material";
import { EntryPill } from "@/components/EntryPill";

const NARROW = "@container (max-width: 520px)";

export const metadataLabelSx = {
  fontSize: 10,
  fontWeight: 500,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: "neutral.mutedText"
};

const Column = ({ name, kind, values = [], flex }) => (
  <Stack
    sx={{
      gap: 0.75,
      minWidth: 0,
      flex,
      [NARROW]: { flex: "none", width: "100%" }
    }}
  >
    <Typography sx={metadataLabelSx}>{name}</Typography>
    <Stack
      direction="row"
      sx={{
        flexWrap: "wrap",
        gap: 0.75
      }}
    >
      {values.length > 0 ? (
        values.map((value) => (
          <EntryPill
            key={value}
            kind={kind}
          >
            {value}
          </EntryPill>
        ))
      ) : (
        <Typography sx={{ color: "gray", pl: 0.25 }}>---</Typography>
      )}
    </Stack>
  </Stack>
);

const names = (items = []) => items.map(({ name }) => name);

export const MetadataTable = ({ log }) => (
  <Box sx={{ containerType: "inline-size" }}>
    <Stack
      direction="row"
      sx={{
        gap: 3,
        [NARROW]: { flexDirection: "column", gap: 1.5 }
      }}
    >
      <Column
        name="Logbooks"
        kind="logbook"
        values={names(log?.logbooks)}
        flex="0 0 46%"
      />
      <Column
        name="Tags"
        kind="tag"
        values={names(log?.tags)}
        flex="0 0 28%"
      />
      <Column
        name="Entry type"
        kind="type"
        values={log?.level ? [log.level] : []}
        flex={1}
      />
    </Stack>
  </Box>
);
