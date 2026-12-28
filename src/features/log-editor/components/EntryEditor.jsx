import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Alert, Button, Snackbar, Stack, Typography } from "@mui/material";
import { Description } from "@/features/log-editor/components/Description/Description";
import { BackButton } from "@/components/BackButton";
import { TextInput } from "@/components/form/TextInput";
import { LogbooksMultiSelect } from "@/components/form/LogbooksMultiSelect";
import { TagsMultiSelect } from "@/components/form/TagsMultiSelect";
import { EntryTypeSelect } from "@/components/form/EntryTypeSelect";
import { PropertyCollectionInput } from "@/features/log-editor/components/PropertyCollectionInput/PropertyCollectionInput";
import { useAttachments } from "@/features/log-editor/hooks/useAttachments";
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

  // Held here, since a file that is still converting blocks submitting
  const attachmentsField = useAttachments({ control });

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
      sx={{
        gap: 1,
        px: 4,
        pb: 4,
        pt: 2,
        maxWidth: "900px",
        margin: "0 auto",
        width: "100%",
        height: "fit-content"
      }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: "center",
          gap: 2
        }}
      >
        <BackButton />
        <Typography
          component="h2"
          variant="h3"
          sx={{
            fontSize: "1.75rem",
            py: 1
          }}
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
        sx={{
          gap: 2,
          pb: 6
        }}
      >
        <Stack
          direction="column"
          sx={{ gap: 2 }}
        >
          <Stack
            direction="row"
            sx={{
              gap: 2,
              "& > div": { flex: "1" }
            }}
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
            sx={{
              gap: 2,
              "& > div": { flex: "1" }
            }}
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
          attachmentsField={attachmentsField}
          isEditing={isEditing}
        />
        <PropertyCollectionInput control={control} />
        <Stack
          direction="row"
          sx={{
            gap: 2,
            justifyContent: "flex-end",
            "& button": { minWidth: "90px" }
          }}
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
            disabled={submitDisabled || attachmentsField.isConvertingFile}
          >
            Submit
          </Button>
        </Stack>
      </Stack>
    </Stack>
  );
};
