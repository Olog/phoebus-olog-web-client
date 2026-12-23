import { Fragment } from "react";
import { Box } from "@mui/material";

export const KeyValueTable = ({ data }) => (
  <Box
    sx={{
      display: "grid",
      gridTemplateColumns: "max-content 1fr",
      columnGap: 1.5,
      rowGap: 0.5,
      fontSize: 13,
      lineHeight: "19px",
      overflowWrap: "anywhere"
    }}
  >
    {data.map(({ name, value }, i) => (
      <Fragment key={`${name}-${i}`}>
        <Box
          component="span"
          sx={{ color: "neutral.mutedText" }}
        >
          {name}
        </Box>
        <span>{value}</span>
      </Fragment>
    ))}
  </Box>
);
