import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Button,
  Snackbar,
  Stack,
  Tooltip,
  Typography
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Description } from "@/features/log-editor/components/Description/Description";
import { TextInput } from "@/components/form/TextInput";
import { LogbooksMultiSelect } from "@/components/form/LogbooksMultiSelect";
import { TagsMultiSelect } from "@/components/form/TagsMultiSelect";
import { EntryTypeSelect } from "@/components/form/EntryTypeSelect";
import { PropertyCollectionInput } from "@/features/log-editor/components/PropertyCollectionInput/PropertyCollectionInput";
import { ologApi } from "@/lib/ologApi";
import { useIsAuthenticated } from "@/hooks/useIsAuthenticated";
import { useCustomSnackbar } from "@/hooks/useCustomSnackbar";

const errorText =
  "Misconfigured level values. Please contact your administrator.";

const getOptionLabel = (option) => option.name;
const isOptionEqualToValue = (option, value) => option.name === value.name;

export const EntryEditor = ({
  form,
  title,
  onSubmit,
  submitDisabled,
  isEditing
}) => {
  const topElem = useRef();
  const navigate = useNavigate();
  const { control, handleSubmit, formState } = form;

  const { isAuthenticated } = useIsAuthenticated();
  const { enqueueSnackbar } = useCustomSnackbar();

  const { data: logbooks } = ologApi.endpoints.getLogbooks.useQuery();
  const { data: tags } = ologApi.endpoints.getTags.useQuery();
  const { data: levels, error: levelsError } =
    ologApi.endpoints.getLevels.useQuery();
  const [showLevelsError, setShowLevelsError] = useState(false);

  useEffect(() => {
    if (levelsError) {
      setShowLevelsError(true);
    }
  }, [levelsError]);

  // Scroll to top if there are field errors
  useEffect(() => {
    if (Object.keys(formState.errors).length > 0) {
      if (
        topElem.current &&
        typeof topElem.current.scrollIntoView === "function"
      ) {
        topElem.current.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [formState]);

  const handleEntrySubmit = (formData) => {
    if (!formData || !isAuthenticated) {
      return enqueueSnackbar("You must be logged in to submit a log entry", {
        severity: "error"
      });
    }
    handleSubmit(onSubmit)(formData);
  };

  return (
    <Stack
      gap={1}
      px={4}
      pb={4}
      pt={2}
      maxWidth="900px"
      margin="0 auto"
      width="100%"
      height="fit-content"
    >
      <Stack
        direction="row"
        alignItems="center"
        gap={2}
      >
        <Tooltip title="Go back">
          <Button
            sx={{
              borderRadius: "100%",
              minWidth: "fit-content",
              color: (theme) => theme.palette.text.primary
            }}
            onClick={() => navigate(-1)}
          >
            <ArrowBackIcon />
          </Button>
        </Tooltip>
        <Typography
          component="h2"
          variant="h3"
          fontSize="1.75rem"
          py={1}
        >
          {title}
        </Typography>
      </Stack>
      <span ref={topElem} />
      {isEditing && (
        <Alert
          severity="info"
          sx={{ mb: 2 }}
        >
          You&apos;re editing an existing entry
        </Alert>
      )}
      <Stack
        component="form"
        onSubmit={handleEntrySubmit}
        gap={2}
        pb={6}
      >
        <Stack
          direction="column"
          gap={2}
        >
          <Stack
            direction="row"
            gap={2}
            sx={{ "& > div": { flex: "1" } }}
          >
            <TextInput
              name="title"
              label="Title"
              control={control}
              defaultValue=""
              rules={{
                required: {
                  value: true,
                  message: "Please specify a title."
                }
              }}
            />

            <EntryTypeSelect
              rules={{
                validate: {
                  notEmpty: (val) => {
                    return val || "Please select an Entry Type";
                  }
                }
              }}
              control={control}
              options={levels}
              getOptionLabel={getOptionLabel}
              isOptionEqualToValue={isOptionEqualToValue}
            />
            <Snackbar
              open={showLevelsError}
              autoHideDuration={6000}
            >
              <Alert
                severity="error"
                variant="filled"
                onClose={() => setShowLevelsError(false)}
              >
                {errorText}
              </Alert>
            </Snackbar>
          </Stack>
          <Stack
            direction="row"
            gap={2}
            sx={{ "& > div": { flex: "1" } }}
          >
            <LogbooksMultiSelect
              control={control}
              rules={{
                validate: {
                  notEmpty: (val) =>
                    val?.length > 0 || "Select at least one logbook"
                }
              }}
              options={logbooks}
              getOptionLabel={getOptionLabel}
              isOptionEqualToValue={isOptionEqualToValue}
            />
            <TagsMultiSelect
              control={control}
              options={tags}
              getOptionLabel={getOptionLabel}
              isOptionEqualToValue={isOptionEqualToValue}
            />
          </Stack>
        </Stack>
        <Description
          form={form}
          isEditing={isEditing}
        />
        <PropertyCollectionInput control={control} />
        <Stack
          gap={2}
          direction="row"
          justifyContent="flex-end"
          sx={{ "& button": { minWidth: "90px" } }}
        >
          <Button
            variant="outlined"
            onClick={() => navigate("/")}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={submitDisabled}
          >
            Submit
          </Button>
        </Stack>
      </Stack>
    </Stack>
  );
};
