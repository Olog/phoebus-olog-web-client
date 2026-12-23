import { Box, Stack, Typography } from "@mui/material";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import EditIcon from "@mui/icons-material/Edit";
import { FormattedDate } from "@/components/FormattedDate";
import { EntryPillList } from "@/features/search/components/EntryPillList";
import { CommonMark } from "@/components/CommonMark/CommonMark";
import { useAdvancedSearch } from "@/features/search/stores/advancedSearchSlice";
import { useEnhancedSearchParams } from "@/features/search/hooks/useEnhancedSearchParams";

export const SearchResultSingleItem = ({
  log,
  selected,
  onClick,
  margin,
  insetDivider,
  handleKeyDown,
  isGroupEntry,
  groupCount
}) => {
  const { isSearchActive } = useEnhancedSearchParams();
  const { condensedEntries } = useAdvancedSearch();
  return (
    <Stack
      id={`search-result-log-${log.id}`}
      direction="row"
      onClick={() => onClick(log.id)}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      data-id={log.id}
      sx={{
        pl: 0.5,
        position: "relative",

        borderBottom: (theme) =>
          insetDivider ? "none" : `1px solid ${theme.palette.neutral.border}`,

        borderRadius: "1px",

        "&:focus": {
          outline: "none"
        },

        ...(!selected && {
          "&:hover": {
            cursor: "pointer",
            backgroundColor: "#ECF0F3"
          }
        }),

        ...(selected && {
          "&:hover": {
            cursor: "pointer"
          },
          borderRadius: "1px",
          backgroundColor: "neutral.selected"
        }),

        "&:last-child": {
          borderBottom: "none"
        }
      }}
    >
      <Box
        sx={{
          width: 34,
          flexShrink: 0,
          position: "relative"
        }}
      >
        {margin}
      </Box>
      <Stack
        sx={{
          flex: 1,
          minWidth: 0,
          pr: 5,
          py: !condensedEntries ? 0.6 : 0.8,
          borderBottom: insetDivider ? "1px solid #ECEEF0" : "none"
        }}
      >
        <Stack
          sx={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between"
          }}
        >
          <Typography
            noWrap
            variant="body2"
            sx={{
              fontSize: ".7rem",
              lineHeight: 1.2
            }}
          >
            {log.owner}
          </Typography>

          <FormattedDate
            date={log.createdDate}
            variant="body2"
            sx={{ whiteSpace: "nowrap", fontSize: "0.75rem" }}
          />
        </Stack>
        <Stack
          sx={{
            maxHeight: "20px",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1
          }}
        >
          <Stack
            sx={{
              flexDirection: "row",
              alignItems: "baseline",
              minWidth: 0
            }}
          >
            <Typography
              noWrap
              sx={{
                fontSize: ".8rem",
                fontWeight: "bold",
                textOverflow: "ellipsis"
              }}
            >
              {log.title}
            </Typography>
            {groupCount > 0 && (
              <Typography
                component="span"
                sx={{
                  fontSize: ".75rem",
                  color: "#4A5560",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  ml: 1
                }}
              >
                {groupCount} entries
              </Typography>
            )}
          </Stack>
          <Stack
            sx={{
              flexDirection: "row",
              alignItems: "center",
              flexShrink: 0,
              gap: 0.5,
              mt: 0.8,
              "& > svg": { color: "grey.700", opacity: 0.8 }
            }}
          >
            {log?.attachments?.length > 0 && (
              <AttachFileIcon
                fontSize="small"
                sx={{
                  cursor: "default",
                  fontSize: "1rem"
                }}
              />
            )}
            {log?.modifyDate && (
              <EditIcon
                sx={{
                  cursor: "default",
                  fontSize: ".9rem"
                }}
              />
            )}
          </Stack>
        </Stack>

        {!condensedEntries && (
          <CommonMark
            commonmarkSrc={log.source}
            isSummary
            sx={{
              fontSize: ".8rem",
              margin: 0
            }}
          />
        )}

        {!isGroupEntry && !condensedEntries && (
          <EntryPillList
            logbooks={log?.logbooks}
            tags={log?.tags}
            level={log?.level}
            showLevel={isSearchActive}
            sx={{ minWidth: 0 }}
          />
        )}
      </Stack>
    </Stack>
  );
};
