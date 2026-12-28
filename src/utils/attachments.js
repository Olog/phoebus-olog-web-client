import { customization } from "@/config/customization";

// Attachments have one shape in the client: the server's fields, plus the
// client-only ones below. `file` is set only until the attachment is uploaded.
const CLIENT_FIELDS = ["isImage", "url", "file"];

const isImageType = (type) => Boolean(type?.toLowerCase().startsWith("image"));

export const attachmentFromServer = (attachment) => ({
  ...attachment,
  // Older entries have none, and an edit can save an empty one
  displayName: attachment.displayName || attachment.filename,
  isImage: isImageType(attachment.fileMetadataDescription),
  url: `${customization.BACKEND_URL}/attachment/${attachment.id}`
});

// The id is set here, so that the description can refer to an embedded image
// before it is uploaded. Whoever calls this revokes the url.
export const attachmentFromFile = ({ file, id, displayName }) => {
  const isImage = isImageType(file.type);
  return {
    id,
    filename: file.name,
    displayName,
    fileMetadataDescription: isImage ? "image" : "file",
    isImage,
    url: URL.createObjectURL(file),
    file
  };
};

// Keeps every server field: an edit overwrites the ones it leaves out
export const attachmentToServer = (attachment) =>
  Object.fromEntries(
    Object.entries(attachment).filter(([key]) => !CLIENT_FIELDS.includes(key))
  );
