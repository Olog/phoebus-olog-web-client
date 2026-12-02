import { Chip } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

const VARIANTS = {
  soft: {
    height: 22,
    borderRadius: "11px",
    fontSize: 11,
    "& .MuiChip-label": { px: "10px", lineHeight: "22px" },
    "& .MuiChip-deleteIcon": { fontSize: 14 }
  },
  bordered: {
    height: 18,
    borderWidth: 1,
    borderStyle: "solid",
    borderRadius: "10px",
    fontSize: 11,
    "& .MuiChip-label": { px: "8px", lineHeight: "16px" },
    "& .MuiChip-deleteIcon": { fontSize: 12 }
  }
};

const ARIA_NOUNS = { logbook: "logbook", tag: "tag", type: "level" };

export const EntryPill = ({ kind, variant = "soft", children, ...props }) => (
  <Chip
    label={children}
    deleteIcon={<CloseIcon />}
    aria-label={`has ${ARIA_NOUNS[kind]} ${children}`}
    sx={[
      ({ palette }) => ({
        backgroundColor: palette.entryPill[kind].fill,
        borderColor: palette.entryPill[kind].border,
        color: palette.entryPill[kind].text,
        "& .MuiChip-deleteIcon": {
          margin: "0 6px 0 -6px",
          color: "inherit",
          opacity: 0.6,
          "&:hover": { color: "inherit", opacity: 1 }
        }
      }),
      VARIANTS[variant]
    ]}
    {...props}
  />
);
