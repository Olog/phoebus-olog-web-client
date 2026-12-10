import { Suspense, lazy, useState } from "react";
import {
  Alert,
  Skeleton,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from "@mui/material";
import { useWatch } from "react-hook-form";
import { TextInput } from "components/shared/input/TextInput";

const RichDescriptionEditor = lazy(() => import("./RichDescriptionEditor"));

const MODE_KEY = "descriptionEditorMode";

const editorSkeleton = (
  <Skeleton
    variant="rounded"
    sx={{ height: (theme) => theme.spacing(27) }}
  />
);

// Markdown by default: rich text reformats half the entries it edits
const readMode = () => {
  try {
    return window.localStorage.getItem(MODE_KEY) === "rich"
      ? "rich"
      : "markdown";
  } catch {
    return "markdown";
  }
};

const saveMode = (mode) => {
  try {
    window.localStorage.setItem(MODE_KEY, mode);
  } catch {
    // Storage may be blocked
  }
};

// Description as rich text or Markdown. editorRef is the rich-text editor's.
const DescriptionInput = ({
  control,
  onPaste,
  inputRef,
  editorRef,
  resolveSrc,
  onImageFiles
}) => {
  const [mode, setMode] = useState(readMode);
  const [unsupported, setUnsupported] = useState(null);
  const value = useWatch({ control, name: "description" }) ?? "";

  const onModeChange = (_event, newMode) => {
    if (newMode) {
      setMode(newMode);
      setUnsupported(null);
      saveMode(newMode);
    }
  };

  const onUnsupportedMarkdown = (markdown) => {
    setMode("markdown");
    setUnsupported(markdown);
  };

  return (
    <Stack gap={1}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
      >
        <Typography
          variant="body2"
          color="text.secondary"
        >
          {mode === "rich" && "Description"}
        </Typography>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={mode}
          onChange={onModeChange}
          aria-label="Description format"
        >
          <ToggleButton
            value="rich"
            disabled={unsupported === value}
          >
            Rich text
          </ToggleButton>
          <ToggleButton value="markdown">Markdown</ToggleButton>
        </ToggleButtonGroup>
      </Stack>
      {unsupported !== null && (
        <Alert severity="info">
          Some of this description&apos;s Markdown would change in the rich-text
          editor, so it opens as Markdown.
        </Alert>
      )}
      {mode === "rich" ? (
        <Suspense fallback={editorSkeleton}>
          <RichDescriptionEditor
            editorRef={editorRef}
            control={control}
            resolveSrc={resolveSrc}
            onImageFiles={onImageFiles}
            onUnsupportedMarkdown={onUnsupportedMarkdown}
            fallback={editorSkeleton}
          />
        </Suspense>
      ) : (
        <TextInput
          name="description"
          label="Description"
          control={control}
          defaultValue=""
          multiline
          minRows={7}
          maxRows={12}
          sx={{ "& .MuiInputBase-root": { padding: 0 } }}
          onPaste={onPaste}
          inputRef={inputRef}
        />
      )}
    </Stack>
  );
};

export default DescriptionInput;
