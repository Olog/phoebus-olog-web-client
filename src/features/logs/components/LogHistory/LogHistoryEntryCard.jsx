import { Box, Stack, Typography } from "@mui/material";
import { LogDetails } from "@/features/logs/components/LogDetails/LogDetails";
import { FormattedDate } from "@/components/FormattedDate";

export const LogHistoryEntryCard = ({ log }) => {
  const displayDate = log.modifyDate || log.createdDate;
  const dateLabel = log.modifyDate ? "Edited at:" : "Created at:";

  return (
    <Box
      sx={{
        margin: "0 0 10px 0",
        borderRadius: "4px",
        overflow: "hidden"
      }}
    >
      <Box
        sx={{
          borderRadius: "4px 4px 0 0",
          bgcolor: "neutral.surface",
          pt: 1.25,
          pb: 1,
          px: 3
        }}
      >
        <Stack
          sx={{
            flexDirection: "row",
            justifyContent: "space-between",
            width: "100%"
          }}
        >
          <Stack>
            <Typography
              noWrap
              sx={{
                fontSize: ".85rem",
                lineHeight: "100%"
              }}
            >
              {log.owner}
            </Typography>
            <Typography
              sx={{
                fontSize: ".975rem",
                fontWeight: 500,
                mt: 0.8
              }}
            >
              {log.title}
            </Typography>
          </Stack>

          <Stack
            sx={{
              minWidth: "130px",
              alignItems: "flex-end"
            }}
          >
            <Stack
              direction="row"
              sx={{
                alignItems: "center",
                mr: 1.5,
                gap: 1.25
              }}
            >
              <Typography
                component="span"
                sx={{ fontSize: ".75rem", color: "text.secondary" }}
              >
                {dateLabel}
              </Typography>
              <FormattedDate
                date={displayDate}
                expanded
                sx={{ fontSize: ".8rem" }}
              />
            </Stack>
          </Stack>
        </Stack>
      </Box>
      <Box
        sx={{
          padding: 0,
          borderWidth: "0 2px 2px 2px",
          borderStyle: "solid",
          borderColor: "neutral.surface",
          borderRadius: "0 0 4px 4px"
        }}
      >
        <LogDetails log={log} />
      </Box>
    </Box>
  );
};
