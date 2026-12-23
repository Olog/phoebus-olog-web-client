import { Link, Stack } from "@mui/material";
import LaunchIcon from "@mui/icons-material/Launch";

// A link to another site: opens in a new tab and shows an "external" icon.
// Pass `label` for a11y when the children aren't plain text.
export const ExternalLink = ({ href, label, children, ...props }) => (
  <Link
    href={href}
    target="_blank"
    aria-label={`${label ? label : children}, opens in new tab`}
    {...props}
  >
    <Stack
      component="span"
      sx={{
        flexDirection: "row",
        alignItems: "center",
        gap: 0.5
      }}
    >
      {children}
      <LaunchIcon fontSize="small" />
    </Stack>
  </Link>
);
