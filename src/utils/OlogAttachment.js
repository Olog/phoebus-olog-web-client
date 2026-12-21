import customization from "@/config/customization";

/**
 * Simple wrapper for a File object and a (pre-defined) id. The use case is when
 * adding an embedded image into the body/description markup: a unique id must be
 * determined at that point and later referenced when uploading the attachment.
 */
export default class OlogAttachment {
  file;
  id;
  filename;
  fileMetadataDescription;
  isImage = false;
  url;
  constructor({ attachment, file, id }) {
    // Is a remote attachment from an existing log entry
    if (attachment) {
      this.id = attachment.id;
      this.file = attachment.file;
      this.filename = attachment.filename;
      this.fileMetadataDescription = attachment.fileMetadataDescription;
      this.url =
        attachment.url ??
        `${customization.BACKEND_URL}/attachment/${attachment.id}`;
    }
    // Otherwise it is local to the browser / in the editor
    else {
      this.file = file;
      this.id = id;
      this.filename = file.name;
      if (file?.type?.startsWith("image")) {
        this.fileMetadataDescription = "image";
      } else {
        this.fileMetadataDescription = "file";
      }
      this.url = URL.createObjectURL(file);
    }
    if (this.fileMetadataDescription?.toLowerCase()?.startsWith("image")) {
      this.isImage = true;
    }
  }
}
