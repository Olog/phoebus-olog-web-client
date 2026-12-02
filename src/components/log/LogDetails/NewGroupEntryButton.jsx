import { Link } from "react-router-dom";
import { Button, alpha } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

const NewGroupEntryButton = ({ log }) => (
  <Button
    component={Link}
    to={`/logs/${log.id}/new-group-entry`}
    startIcon={<AddIcon sx={{ width: "16px" }} />}
    sx={{
      height: 28,
      pl: 1.25,
      pr: 1.5,
      borderRadius: "14px",
      color: "primary.dark",
      fontWeight: 500,
      whiteSpace: "nowrap",
      bgcolor: (theme) => alpha(theme.palette.primary.main, 0.15),
      "&:hover": {
        bgcolor: (theme) => alpha(theme.palette.primary.main, 0.25)
      },
      "& .MuiButton-startIcon": { mr: 0.5 }
    }}
  >
    New group entry
  </Button>
);

export default NewGroupEntryButton;
