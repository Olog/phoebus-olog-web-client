import { useId, useState } from "react";
import { Box, Stack } from "@mui/material";
import { DetailsToggle } from "./DetailsToggle";
import { LogAttachmentsHeader } from "./LogAttachmentsHeader";
import LogProperties from "./LogProperties";
import MetadataTable from "./MetadataTable";
import { CommonMark } from "@/components/CommonMark/CommonMark";

const LogDetails = ({ log, className }) => {
  const panelId = useId();
  const [detailsOpen, setDetailsOpen] = useState(false);

  const filteredProperties =
    log?.properties?.filter(
      (it) =>
        it.name.toLowerCase() !== "log entry group" &&
        it.state.toLowerCase() === "active"
    ) ?? [];
  const hasDetails = filteredProperties.length > 0;
  const hasContentAbove = Boolean(log.source) || log?.attachments?.length > 0;

  return (
    <Stack
      className={`LogDetails ${className}`}
      gap={0}
      pt={1.5}
      pb={1.5}
      px={3}
    >
      <LogAttachmentsHeader log={log} />
      {log.source && (
        <CommonMark
          sx={{ my: 0.5 }}
          commonmarkSrc={log.source}
        />
      )}
      <Box mt={hasContentAbove ? 1.5 : 0}>
        <MetadataTable log={log} />
      </Box>
      {hasDetails && (
        <DetailsToggle
          open={detailsOpen}
          panelId={panelId}
          onToggle={() => setDetailsOpen((prev) => !prev)}
        />
      )}
      {hasDetails && detailsOpen && (
        <LogProperties
          id={panelId}
          properties={filteredProperties}
        />
      )}
    </Stack>
  );
};

export default LogDetails;
