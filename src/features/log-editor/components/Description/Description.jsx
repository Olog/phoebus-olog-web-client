import { Alert, Skeleton, Stack, Typography, styled } from "@mui/material";
import { Suspense, lazy, useRef, useState } from "react";
import { useController } from "react-hook-form";
import { FaMarkdown } from "react-icons/fa";
import { EmbedImageDialog } from "./EmbedImageDialog";
import { ExternalLink } from "@/components/Link/ExternalLink";
import { Attachment } from "@/features/log-editor/components/Attachment";
import { customization } from "@/config/customization";
import { DroppableFileUploadInput } from "@/components/form/DroppableFileUploadInput";
import { useAttachments } from "@/features/log-editor/hooks/useAttachments";
import { useEmbeddedAttachments } from "@/features/log-editor/hooks/useEmbeddedAttachments";

const DescriptionEditor = lazy(() =>
  import("./DescriptionEditor/DescriptionEditor").then((module) => ({
    default: module.DescriptionEditor
  }))
);

// As tall as the empty editor
const editorSkeleton = (
  <Skeleton
    variant="rounded"
    sx={{ height: (theme) => theme.spacing(29) }}
  />
);

const RenderedAttachmentsContainer = styled("div")(
  ({ hasAttachments, theme }) => ({
    display: "flex",
    flexWrap: "wrap",
    flexDirection: "row",
    alignItems: "center",
    columnGap: ".7rem",
    rowGap: "1rem",
    padding: "0.5rem",
    border: `solid 1px ${theme.palette.gray}`,
    borderRadius: "5px",
    "& > div": {
      width: hasAttachments ? "160px" : "100%"
    },
    "& > div:nth-child(1)": {
      width: hasAttachments ? "fit-content" : "100%"
    }
  })
);

export const Description = ({ form, isEditing }) => {
  const { control, formState, getValues } = form;
  const editorRef = useRef();
  // Registered here, not in the lazy editor: a field that mounts after a
  // draft is restored keeps showing the draft when the form resets
  const { field: description } = useController({
    name: "description",
    control,
    defaultValue: ""
  });

  const {
    attachments,
    addFile,
    addFiles,
    appendAttachment,
    removeAttachment,
    isConvertingFile,
    maxFileSizeMb,
    maxRequestSizeMb
  } = useAttachments({ control });

  const [initialImage, setInitialImage] = useState(null);
  const [showEmbedImageDialog, setShowEmbedImageDialog] = useState(false);

  const { onDescriptionChanged, onAttachmentRemoved, resolveSrc } =
    useEmbeddedAttachments({
      editorRef,
      getValues,
      onChange: description.onChange,
      appendAttachment,
      removeAttachment,
      isEditing
    });

  // Opens the embed dialog for images pasted or dropped into the editor
  const onImageFiles = (files) => {
    if (!isEditing && files.length > 0) {
      setInitialImage(files[0]);
      setShowEmbedImageDialog(true);
    }
  };

  const addEmbeddedImage = (file, width, height) => {
    const { id } = addFile(file);
    editorRef.current.insertImage({ id, width, height });
  };

  return (
    <Stack sx={{ gap: 1 }}>
      <Stack sx={{ gap: 0.5 }}>
        <Typography
          variant="body2"
          sx={{ color: "text.secondary" }}
        >
          Description
        </Typography>
        <Suspense fallback={editorSkeleton}>
          <DescriptionEditor
            value={description.value ?? ""}
            onChange={onDescriptionChanged}
            onBlur={description.onBlur}
            editorRef={editorRef}
            resolveSrc={resolveSrc}
            onImageFiles={onImageFiles}
            onEmbedImage={
              isEditing ? undefined : () => setShowEmbedImageDialog(true)
            }
            fallback={editorSkeleton}
          />
        </Suspense>
        <ExternalLink
          href={`${customization.BACKEND_URL}/help/CommonmarkCheatsheet`}
          label="CommonMark Formatting Help"
          sx={{ alignSelf: "flex-start", mt: 0.5 }}
        >
          <Stack
            sx={{
              flexDirection: "row",
              gap: 0.5,
              alignItems: "center"
            }}
          >
            <FaMarkdown />
            <Typography
              variant="caption"
              component="span"
            >
              CommonMark Formatting Help
            </Typography>
          </Stack>
        </ExternalLink>
      </Stack>
      <Stack sx={{ mt: 2 }}>
        <RenderedAttachmentsContainer hasAttachments={attachments.length > 0}>
          <DroppableFileUploadInput
            id="attachments-upload"
            dragLabel="Drag Here"
            browseLabel="Choose file(s)"
            multiple
            onFileChanged={addFiles}
            maxFileSizeMb={maxFileSizeMb}
            maxRequestSizeMb={maxRequestSizeMb}
            disabled={isEditing}
            isConvertingFile={isConvertingFile}
          />
          {attachments.map((attachment, index) => (
            <Attachment
              key={attachment.id}
              attachment={attachment}
              onRemove={() => onAttachmentRemoved(attachment, index)}
              disabled={isEditing}
            />
          ))}
        </RenderedAttachmentsContainer>
        {formState?.errors?.attachments ? (
          <Alert severity="error">
            {formState?.errors?.attachments?.root.message}
          </Alert>
        ) : null}
      </Stack>
      <EmbedImageDialog
        showEmbedImageDialog={showEmbedImageDialog}
        setShowEmbedImageDialog={setShowEmbedImageDialog}
        addEmbeddedImage={addEmbeddedImage}
        initialImage={initialImage}
        setInitialImage={setInitialImage}
        maxFileSizeMb={maxFileSizeMb}
      />
    </Stack>
  );
};
