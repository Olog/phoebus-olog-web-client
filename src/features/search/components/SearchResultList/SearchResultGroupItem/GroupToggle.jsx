import { ButtonBase } from "@mui/material";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { TimelineLine, useTitleCentre } from "./Timeline";

const BUTTON_HEIGHT = 44;
const CHEVRON_SIZE = 22;

export const GroupToggle = ({ expanded, count, onToggle }) => {
  const titleCentre = useTitleCentre();

  const onClick = (e) => {
    e.stopPropagation();
    onToggle();
  };

  return (
    <>
      <ButtonBase
        disableRipple
        onClick={onClick}
        onKeyDown={(e) => e.stopPropagation()}
        aria-expanded={expanded ? "true" : "false"}
        aria-label={`${expanded ? "Collapse" : "Expand"} group of ${count} entries`}
        sx={{
          position: "absolute",
          top: titleCentre - BUTTON_HEIGHT / 2,
          width: "100%",
          height: BUTTON_HEIGHT,
          color: "neutral.mutedText",
          "&.Mui-focusVisible": {
            outline: "2px solid #0099db",
            outlineOffset: "-2px"
          }
        }}
      >
        <ChevronRightIcon
          sx={{
            fontSize: CHEVRON_SIZE,
            transform: expanded ? "rotate(90deg)" : "none",
            transition: "transform 150ms"
          }}
        />
      </ButtonBase>
      {expanded && (
        <TimelineLine
          aria-hidden
          sx={{ top: titleCentre + CHEVRON_SIZE / 2 + 3 }}
        />
      )}
    </>
  );
};
