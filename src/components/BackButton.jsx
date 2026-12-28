import { useNavigate } from "react-router";
import { Button, Tooltip } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

export const BackButton = ({ onClick }) => {
  const navigate = useNavigate();

  return (
    <Tooltip title="Go back">
      <Button
        sx={{
          borderRadius: "100%",
          minWidth: "fit-content",
          color: (theme) => theme.palette.text.primary
        }}
        onClick={onClick ?? (() => navigate(-1))}
      >
        <ArrowBackIcon />
      </Button>
    </Tooltip>
  );
};
