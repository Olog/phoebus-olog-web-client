import { Link } from "react-router-dom";
import { Button } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

const NewGroupEntryButton = ({ log, sx, ...props }) => (
  <Button
    component={Link}
    to={`/logs/${log.id}/new-group-entry`}
    startIcon={<AddIcon sx={{ width: "16px" }} />}
    sx={[
      {
        height: 28,
        pl: 1.25,
        pr: 1.5,
        fontWeight: 500,
        whiteSpace: "nowrap",
        "& .MuiButton-startIcon": { mr: 0.5 }
      },
      ...(Array.isArray(sx) ? sx : [sx])
    ]}
    {...props}
  >
    New group entry
  </Button>
);

export default NewGroupEntryButton;
