import { useEffect, useRef } from "react";
import { useFieldArray } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";
import { useHeicConversion } from "./useHeicConversion";
import { customization } from "@/config/customization";
import { withUniqueName } from "@/features/log-editor/utils/fileNames";
import { ologApi } from "@/lib/ologApi";
import { attachmentFromFile } from "@/utils/attachments";

const BYTES_PER_MB = 1000000;

// The form's attachments, with the server's size limits
export const useAttachments = ({ control }) => {
  const { data: serverInfo } = ologApi.endpoints.getServerInfo.useQuery();
  const maxFileSizeMb =
    serverInfo?.serverConfig?.maxFileSize ?? customization.defaultMaxFileSizeMb;
  const maxRequestSizeMb =
    serverInfo?.serverConfig?.maxRequestSize ??
    customization.defaultMaxRequestSizeMb;

  const { convertHeicToJpeg, isConvertingFile } = useHeicConversion();

  const {
    fields: attachments,
    remove: removeAttachment,
    append: appendAttachment
  } = useFieldArray({
    control,
    name: "attachments",
    keyName: "reactHookFormId", // default is 'id', which would override the attachment's id
    rules: {
      validate: {
        maxRequestSize: (attachments = []) => {
          const total = attachments.reduce(
            (sum, { file }) => sum + (file?.size ?? 0),
            0
          );
          return (
            total < maxRequestSizeMb * BYTES_PER_MB ||
            `Attachments exceed total maximum upload size of ${maxRequestSizeMb}MB`
          );
        },
        maxFileSize: (attachments = []) => {
          const tooLarge = attachments
            .filter(({ file }) => file?.size > maxFileSizeMb * BYTES_PER_MB)
            .map(({ filename }) => filename);
          return (
            tooLarge.length === 0 ||
            `Attachments exceed max filesize (${maxFileSizeMb}MB): ${tooLarge}`
          );
        }
      }
    }
  });

  // Released only on unmount, since undo can restore a removed attachment
  const localUrls = useRef([]);
  useEffect(
    () => () => {
      localUrls.current.forEach((url) => URL.revokeObjectURL(url));
      localUrls.current = [];
    },
    []
  );

  const addFile = (file) => {
    const attachment = attachmentFromFile({
      file: withUniqueName(file),
      id: uuidv4(),
      displayName: file.name
    });
    localUrls.current.push(attachment.url);
    appendAttachment(attachment);
    return attachment;
  };

  const addFiles = (files) => {
    Array.from(files ?? []).forEach(async (file) => {
      addFile(await convertHeicToJpeg(file));
    });
  };

  return {
    attachments,
    addFile,
    addFiles,
    appendAttachment,
    removeAttachment,
    isConvertingFile,
    maxFileSizeMb,
    maxRequestSizeMb
  };
};
