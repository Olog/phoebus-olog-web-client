import { useEffect, useRef } from "react";
import { Box, Stack, Typography } from "@mui/material";
import { KeyValueTable } from "./KeyValueTable";
import { metadataLabelSx } from "./MetadataTable";

const activeAttributes = (property) =>
  property.attributes?.filter((it) => it.state.toLowerCase() === "active") ??
  [];

const LogProperties = ({ id, properties }) => {
  const panelRef = useRef(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    panelRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "nearest"
    });
  }, []);

  return (
    <Stack
      ref={panelRef}
      id={id}
      role="region"
      aria-label="Properties"
      direction="row"
      flexWrap="wrap"
      columnGap={5}
      rowGap={2}
      mt={2}
      sx={{ scrollMarginBottom: "70px" }}
    >
      {properties.map((property, index) => (
        <Box
          key={`${property.name}-${index}`}
          sx={{ flex: "0 0 auto", width: "fit-content", maxWidth: "100%" }}
        >
          <Typography
            sx={[
              metadataLabelSx,
              { mb: 0.75, fontWeight: 700, color: "#3C4650" }
            ]}
          >
            {property.name}
          </Typography>
          <KeyValueTable data={activeAttributes(property)} />
        </Box>
      ))}
    </Stack>
  );
};

export default LogProperties;
