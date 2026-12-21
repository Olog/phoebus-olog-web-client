import { Button, Link } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

// An MUI Link that routes within the app.
// Pass `label` for a11y when the children aren't plain text.
export const InternalLink = ({ label, to, children, ...props }) => (
  <Link
    component={RouterLink}
    to={to}
    aria-label={label ? label : children}
    {...props}
  >
    {children}
  </Link>
);

// An InternalLink styled as a Button.
export const InternalButtonLink = ({ children, label, to, ...props }) => (
  <Button
    component={RouterLink}
    to={to}
    aria-label={label ? label : children}
    sx={{
      whiteSpace: "nowrap"
    }}
    {...props}
  >
    {children}
  </Button>
);
