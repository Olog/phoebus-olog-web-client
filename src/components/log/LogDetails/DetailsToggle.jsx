import { Box, Link } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

export const DetailsToggle = ({ open, panelId, onToggle }) => (
  <Link
    component="button"
    type="button"
    aria-expanded={open}
    aria-controls={panelId}
    onClick={onToggle}
    color="text.secondary"
    sx={{
      alignSelf: "flex-start",
      display: "flex",
      alignItems: "center",
      gap: 0.25,
      mt: 2.5,
      fontSize: ".8rem"
    }}
  >
    <Box
      component="span"
      sx={{ display: "inline-grid", textAlign: "left" }}
    >
      {["Hide properties", "Show properties"].map((label, index) => (
        <Box
          key={label}
          component="span"
          sx={{
            gridArea: "1 / 1",
            visibility: open === (index === 0) ? "visible" : "hidden"
          }}
        >
          {label}
        </Box>
      ))}
    </Box>
    <ExpandMoreIcon
      sx={{
        fontSize: 16,
        transform: open ? "rotate(180deg)" : "none",
        transition: "transform 150ms",
        "@media (prefers-reduced-motion: reduce)": { transition: "none" }
      }}
    />
  </Link>
);
