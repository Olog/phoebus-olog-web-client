import { Alert, Skeleton, Stack, Typography, styled } from "@mui/material";
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { useController, useFieldArray } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";
import { FaMarkdown } from "react-icons/fa";
import EmbedImageDialog from "./EmbedImageDialog";
import removeImageMarkup from "./removeImageMarkup";
import OlogAttachment from "./OlogAttachment";
import { ologApi } from "api/ologApi";
import { resolveImageSrc } from "components/shared/CommonMark/markdownDialect";
import { ExternalLink } from "components/shared/Link";
import Attachment from "components/Attachment/Attachment";
import customization from "config/customization";
import { DroppableFileUploadInput } from "components/shared/input/FileInput";
import { useFileUtils } from "src/hooks/useFileUtils";

const RichDescriptionEditor = lazy(() => import("./RichDescriptionEditor"));

// As tall as the empty editor
const editorSkeleton = (
  <Skeleton
    variant="rounded"
    sx={{ height: (theme) => theme.spacing(29) }}
  />
);

const embeddedIds = (markdown) =>
  new Set(
    Array.from(markdown.matchAll(/\(attachment\/([^/)\s]+)\)/g), (it) => it[1])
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

const Description = ({ form, isEditing }) => {
  const { control, formState, getValues, setValue } = form;
  const editorRef = useRef();
  // Attachments whose image was deleted, so that undo brings them back
  const removedEmbeds = useRef(new Map());
  // Registered here, not in the lazy editor: a field that mounts after a
  // draft is restored keeps showing the draft when the form resets
  const { field: description } = useController({
    name: "description",
    control,
    defaultValue: ""
  });

  const { convertHeicToJpeg, splitFileName, isConvertingFile } = useFileUtils();

  const [maxRequestSizeMb, setMaxRequestSizeMb] = useState(
    customization.defaultMaxRequestSizeMb
  );
  const [maxFileSizeMb, setMaxFileSizeMb] = useState(
    customization.defaultMaxFileSizeMb
  );
  const [initialImage, setInitialImage] = useState(null);
  const [showEmbedImageDialog, setShowEmbedImageDialog] = useState(false);

  const {
    fields: attachments,
    remove: removeAttachment,
    append: appendAttachment
  } = useFieldArray({
    control,
    name: "attachments",
    keyName: "reactHookFormId", // default is 'id', which would override OlogAttachment#id
    rules: {
      validate: {
        maxRequestSize: (attachments) => {
          const total =
            attachments
              ?.map((it) => it?.file?.size || 0)
              ?.reduce((prev, curr) => curr + prev, 0) ?? 0;
          const max = maxRequestSizeMb * 1000000;
          return (
            total < max ||
            `Attachments exceed total maximum upload size of ${maxRequestSizeMb}MB`
          );
        },
        maxFileSize: (attachments) => {
          const max = maxFileSizeMb * 1000000;
          const results =
            attachments
              ?.filter((it) => it?.file?.size > max)
              ?.map((it) => it?.file?.name) ?? [];
          return (
            results.length === 0 ||
            `Attachments exceed max filesize (${maxFileSizeMb}MB): ${results}`
          );
        }
      }
    }
  });

  const parsedAttachments = useMemo(
    () =>
      attachments?.map((it) => new OlogAttachment({ attachment: it })) ?? [],
    [attachments]
  );

  const { data: serverInfo } = ologApi.endpoints.getServerInfo.useQuery();

  const generateUniqueFileName = (file) => {
    const { name, extension } = splitFileName(file.name);
    return new File([file], `${name}-${new Date().getTime()}.${extension}`, {
      type: file.type,
      lastModified: file.lastModified
    });
  };

  /**
   * Appends an attachment object to the attachments form field
   * @param {*} event
   */
  const onFileChanged = (files) => {
    if (files) {
      // note event.target.files is a FileList, not an array! But we can convert it
      Array.from(files).forEach(async (file) => {
        const convertedFile = await convertHeicToJpeg(file);
        appendAttachment(
          new OlogAttachment({
            file: generateUniqueFileName(convertedFile),
            id: uuidv4()
          })
        );
      });
    }
  };

  /**
   * When an attachment is removed, update the internal state
   * and also remove any embeds found in the description
   */
  const onAttachmentRemoved = (attachment, index) => {
    let description = getValues("description") || "";
    if (description.indexOf(attachment.id) > -1) {
      // Find potential markup referencing the attachment
      let updatedDescription = removeImageMarkup(description, attachment.id);
      setValue("description", updatedDescription);
    }
    removeAttachment(index);
  };

  // Opens the embed dialog for images pasted or dropped into the editor
  const onImageFiles = (files) => {
    if (!isEditing && files.length > 0) {
      setInitialImage(files[0]);
      setShowEmbedImageDialog(true);
    }
  };

  // An embedded image's attachment goes when the image is deleted
  const onDescriptionChanged = (markdown) => {
    const before = embeddedIds(getValues("description") ?? "");
    const after = embeddedIds(markdown);
    description.onChange(markdown);
    if (isEditing) {
      return;
    }
    const current = getValues("attachments") ?? [];
    const deleted = current.filter(
      (it) => before.has(it.id) && !after.has(it.id)
    );
    deleted.forEach((it) => removedEmbeds.current.set(it.id, it));
    if (deleted.length > 0) {
      removeAttachment(deleted.map((it) => current.indexOf(it)));
    }
    after.forEach((id) => {
      const restored = removedEmbeds.current.get(id);
      if (restored && !current.some((it) => it.id === id)) {
        appendAttachment(restored);
      }
      removedEmbeds.current.delete(id);
    });
  };

  // An image that undo brings back is drawn before its attachment is
  const resolveSrc = (src) =>
    resolveImageSrc(src, [
      ...(getValues("attachments") ?? []),
      ...removedEmbeds.current.values()
    ]);

  /**
   * Inserts image markup into the description field
   * @param {*} file
   * @param {*} width
   * @param {*} height
   */
  const addEmbeddedImage = (file, width, height) => {
    const id = uuidv4();
    appendAttachment(
      new OlogAttachment({ file: generateUniqueFileName(file), id })
    );
    editorRef.current.insertImage({ id, width, height });
  };

  // Set the max attachment filesize
  useEffect(() => {
    if (serverInfo?.serverConfig) {
      setMaxRequestSizeMb(
        serverInfo.serverConfig?.maxRequestSize ??
          customization.defaultMaxRequestSizeMb
      );
      setMaxFileSizeMb(
        serverInfo.serverConfig?.maxFileSize ??
          customization.defaultMaxFileSizeMb
      );
    }
  }, [serverInfo]);

  return (
    <Stack gap={1}>
      <Stack gap={0.5}>
        <Typography
          variant="body2"
          color="text.secondary"
        >
          Description
        </Typography>
        <Suspense fallback={editorSkeleton}>
          <RichDescriptionEditor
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
          sx={{ alignSelf: "flex-start" }}
        >
          <Stack
            flexDirection="row"
            gap={0.5}
            alignItems="center"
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
      <Stack mt={2}>
        <RenderedAttachmentsContainer
          hasAttachments={attachments && attachments.length > 0}
        >
          <DroppableFileUploadInput
            id="attachments-upload"
            dragLabel="Drag Here"
            browseLabel="Choose file(s)"
            multiple
            onFileChanged={onFileChanged}
            maxFileSizeMb={maxFileSizeMb}
            maxRequestSizeMb={maxRequestSizeMb}
            disabled={isEditing}
            isConvertingFile={isConvertingFile}
          />
          {parsedAttachments?.map((attachment, index) => {
            return (
              <Attachment
                key={index}
                attachment={attachment}
                removeAttachment={() => onAttachmentRemoved(attachment, index)}
                disabled={isEditing}
              />
            );
          })}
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

export default Description;
