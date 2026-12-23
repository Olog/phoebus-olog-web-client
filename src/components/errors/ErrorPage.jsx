import { useState } from "react";
import {
  Typography,
  Box,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  useMediaQuery
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { InternalButtonLink } from "@/components/Link/InternalLink";
import { theme } from "@/config/theme";

// `details` holds extra information such as a stack trace.
// `SecondaryActionComponent` replaces the "Return to Home" link.
export const ErrorPage = ({
  title,
  subtitle,
  details,
  SecondaryActionComponent,
  homeHref = "/",
  titleProps
}) => {
  const [showDetails, setShowDetails] = useState(false);
  // Imported, not from context: the error boundary sits above the ThemeProvider
  const isDesktop = useMediaQuery(theme.breakpoints.up("sm"));

  const toggleDetails = () => {
    setShowDetails(!showDetails);
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 2
      }}
    >
      <Typography variant="h3">{subtitle}</Typography>
      <Typography
        variant="h2"
        {...titleProps}
      >
        {title}
      </Typography>
      {details ? (
        <Accordion
          expanded={showDetails}
          onChange={toggleDetails}
          sx={{ maxWidth: isDesktop ? "50%" : "100%" }}
        >
          <AccordionSummary
            id="error-details-header"
            aria-controls="error-details-content"
            expandIcon={<ExpandMoreIcon />}
          >
            <Typography
              component="span"
              variant="body1"
            >
              {showDetails ? "Hide Details" : "Show Details"}
            </Typography>
          </AccordionSummary>
          <AccordionDetails
            sx={{
              whiteSpace: "pre",
              overflow: "scroll"
            }}
          >
            <Typography
              variant="body2"
              sx={{ fontFamily: "monospace" }}
            >
              {details}
            </Typography>
          </AccordionDetails>
        </Accordion>
      ) : null}
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          gap: 2
        }}
      >
        {SecondaryActionComponent ?? (
          <InternalButtonLink
            variant="contained"
            to={homeHref}
          >
            Return to Home
          </InternalButtonLink>
        )}
      </Box>
    </Box>
  );
};
