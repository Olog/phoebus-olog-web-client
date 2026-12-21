import { Box } from "@mui/material";

// Shows one of two labels but keeps the width of the longer one,
// so switching between them doesn't shift the layout.
export const SwapLabel = ({ labels, showFirst }) => (
  <Box
    component="span"
    sx={{ display: "inline-grid", textAlign: "left" }}
  >
    {labels.map((label, index) => (
      <Box
        key={label}
        component="span"
        sx={{
          gridArea: "1 / 1",
          visibility: showFirst === (index === 0) ? "visible" : "hidden"
        }}
      >
        {label}
      </Box>
    ))}
  </Box>
);
