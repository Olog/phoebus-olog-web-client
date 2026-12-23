import { Tooltip, Typography } from "@mui/material";
import dayjs from "dayjs";
import { formatFullDate, formatHumanDate } from "@/utils/humanDate";

export const FormattedDate = ({ date, expanded, ...props }) => (
  <Tooltip
    title={formatFullDate(date)}
    placement="top"
  >
    <Typography
      {...props}
      component="time"
      dateTime={dayjs(date).toISOString()}
      onClick={expanded ? (e) => e.stopPropagation() : undefined}
      sx={{ cursor: expanded ? "auto" : "pointer", ...props.sx }}
    >
      {formatHumanDate(date)}
    </Typography>
  </Tooltip>
);
