import { Link } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { SwapLabel } from "@/components/SwapLabel";

export const DetailsToggle = ({ open, panelId, onToggle }) => (
  <Link
    component="button"
    type="button"
    aria-expanded={open}
    aria-controls={panelId}
    onClick={onToggle}
    sx={{
      color: "text.secondary",
      alignSelf: "flex-start",
      display: "flex",
      alignItems: "center",
      gap: 0.25,
      mt: 2.5,
      fontSize: ".8rem"
    }}
  >
    <SwapLabel
      labels={["Hide properties", "Show properties"]}
      showFirst={open}
    />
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
