import { useRef, useState } from "react";
import { Box, IconButton, Stack, Tooltip, Typography } from "@mui/material";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import ContentCopyOutlined from "@mui/icons-material/ContentCopyOutlined";
import EditIcon from "@mui/icons-material/Edit";
import HistoryIcon from "@mui/icons-material/History";
import { LogActions } from "./LogActions";
import { FormattedDate } from "@/components/FormattedDate";
import { InternalLink } from "@/components/Link/InternalLink";
import { useUser } from "@/lib/auth";

export const LogHeader = ({ log, expanded, className, hideNewGroupEntry }) => {
  const [copyUrlLabel, setCopyUrlLabel] = useState("Copy URL");
  const timeoutRef = useRef(null);
  const user = useUser();

  const handleCopyUrl = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    navigator.clipboard.writeText(`${window.location.origin}/logs/${log.id}`);
    setCopyUrlLabel("URL Copied!");
    timeoutRef.current = setTimeout(() => {
      setCopyUrlLabel("Copy URL");
      timeoutRef.current = null;
    }, 5000);
  };

  const stopPropagation = (e) => {
    e.stopPropagation();
  };

  const cursorStyle = expanded ? "auto" : "pointer";

  return (
    <Stack
      className={className}
      sx={{
        flexDirection: "column",
        alignItems: "center",
        width: "100%",
        pt: 1.5,
        pb: 2,
        px: 3
      }}
    >
      <Stack
        sx={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%"
        }}
      >
        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            height: "22px"
          }}
        >
          <Typography
            noWrap
            onClick={expanded ? stopPropagation : undefined}
            sx={{
              fontSize: ".8rem",
              cursor: cursorStyle,
              lineHeight: 1.5
            }}
          >
            {log.owner}
          </Typography>
          <Tooltip title={expanded ? "Log ID" : null}>
            <Typography
              sx={{
                ml: 1,
                backgroundColor: "neutral.badge",
                padding: "4px 6px",
                borderRadius: "4px",
                fontSize: ".7rem",
                lineHeight: "100%",
                cursor: cursorStyle
              }}
              onClick={expanded ? stopPropagation : undefined}
            >
              {log.id}
            </Typography>
          </Tooltip>
          {expanded && (
            <Tooltip title={copyUrlLabel}>
              <IconButton
                size="small"
                color="primary"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCopyUrl();
                }}
                sx={{
                  ml: 0.8,
                  p: "4px"
                }}
              >
                <ContentCopyOutlined
                  sx={{
                    width: "1rem",
                    height: "1rem"
                  }}
                />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
        <Box
          sx={{
            flexShrink: 0,
            mr: 1.5
          }}
        >
          <FormattedDate
            date={log.createdDate}
            expanded={expanded}
            sx={{
              fontSize: ".8rem",
              cursor: cursorStyle
            }}
          />
        </Box>
      </Stack>
      <Stack
        sx={{
          flexDirection: "row",
          alignItems: "flex-end",
          justifyContent: "space-between",
          width: "100%",
          minHeight: 30,
          mt: "5px"
        }}
      >
        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            minWidth: 0
          }}
        >
          <Typography
            sx={{
              fontSize: "1.1rem",
              lineHeight: 1.2,
              fontWeight: 500,
              cursor: cursorStyle
            }}
            onClick={expanded ? stopPropagation : undefined}
          >
            {log.title}
          </Typography>
          {user && expanded && log?.modifyDate && (
            <Tooltip title="View history">
              <Box
                component="span"
                sx={{
                  flexShrink: 0,
                  ml: 1.5,
                  mt: "3px"
                }}
              >
                <InternalLink
                  to={`/logs/${log.id}/history`}
                  label="Edited"
                  onClick={stopPropagation}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.25,
                    fontSize: ".8rem",
                    lineHeight: 1.2,
                    ":hover": { textDecoration: "none" }
                  }}
                >
                  <HistoryIcon
                    sx={{ fontSize: 15, transform: "translateY(-0.5px)" }}
                  />
                  Edited
                </InternalLink>
              </Box>
            </Tooltip>
          )}
        </Stack>
        <Box
          sx={{
            flexShrink: 0,
            mt: expanded ? "-1px" : 0,
            mb: expanded ? "-3px" : "3px"
          }}
        >
          {expanded && (
            <LogActions
              log={log}
              hideNewGroupEntry={hideNewGroupEntry}
            />
          )}
          {!expanded && (
            <Stack
              direction="row"
              onClick={expanded ? stopPropagation : undefined}
              sx={{
                alignItems: "center",
                mr: 1,

                "& > svg": {
                  color: "grey.700",
                  opacity: 0.8,
                  cursor: cursorStyle
                }
              }}
            >
              {log?.modifyDate && (
                <EditIcon
                  sx={{
                    cursor: "default",
                    fontSize: ".9rem"
                  }}
                />
              )}
              {log?.attachments?.length > 0 && (
                <AttachFileIcon
                  fontSize="small"
                  sx={{
                    cursor: "default",
                    fontSize: "1rem"
                  }}
                />
              )}
            </Stack>
          )}
        </Box>
      </Stack>
    </Stack>
  );
};
