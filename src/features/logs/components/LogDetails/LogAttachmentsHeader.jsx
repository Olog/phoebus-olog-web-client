import { Stack } from "@mui/material";
import { AttachmentsGallery } from "./AttachmentsGallery";
import { OlogAttachment } from "@/utils/OlogAttachment";

export const LogAttachmentsHeader = ({ log }) => {
  if (!log?.attachments?.length > 0) {
    return null;
  }

  return (
    <Stack sx={{ mb: 1 }}>
      <AttachmentsGallery
        attachments={
          log?.attachments?.map(
            (it) => new OlogAttachment({ attachment: it })
          ) ?? []
        }
      />
    </Stack>
  );
};
