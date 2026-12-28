import { Stack } from "@mui/material";
import { AttachmentsGallery } from "./AttachmentsGallery";
import { attachmentFromServer } from "@/utils/attachments";

export const LogAttachmentsHeader = ({ log }) => {
  if (!log?.attachments?.length) {
    return null;
  }

  return (
    <Stack sx={{ mb: 1 }}>
      <AttachmentsGallery
        attachments={log.attachments.map(attachmentFromServer)}
      />
    </Stack>
  );
};
