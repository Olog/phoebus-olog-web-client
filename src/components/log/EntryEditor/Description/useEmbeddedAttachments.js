import { useRef } from "react";
import { resolveImageSrc } from "components/shared/CommonMark/markdownDialect";

const embeddedIds = (markdown) =>
  new Set(
    Array.from(markdown.matchAll(/\(attachment\/([^/)\s]+)\)/g), (it) => it[1])
  );

// Keeps an embedded image and its attachment together: when one is removed,
// so is the other, and undo brings both back
export const useEmbeddedAttachments = ({
  editorRef,
  getValues,
  onChange,
  appendAttachment,
  removeAttachment,
  isEditing
}) => {
  // Attachments whose image was deleted
  const removed = useRef(new Map());

  const onDescriptionChanged = (markdown) => {
    const before = embeddedIds(getValues("description") ?? "");
    const after = embeddedIds(markdown);
    onChange(markdown);
    if (isEditing) {
      return;
    }
    const current = getValues("attachments") ?? [];
    const deleted = current.filter(
      (it) => before.has(it.id) && !after.has(it.id)
    );
    deleted.forEach((it) => removed.current.set(it.id, it));
    if (deleted.length > 0) {
      removeAttachment(deleted.map((it) => current.indexOf(it)));
    }
    after.forEach((id) => {
      const restored = removed.current.get(id);
      if (restored && !current.some((it) => it.id === id)) {
        appendAttachment(restored);
      }
      removed.current.delete(id);
    });
  };

  // Deleting its image is what removes an embedded attachment
  const onAttachmentRemoved = (attachment, index) => {
    if (!editorRef.current?.removeImage(attachment.id)) {
      removeAttachment(index);
    }
  };

  // An image that undo brings back is drawn before its attachment is
  const resolveSrc = (src) =>
    resolveImageSrc(src, [
      ...(getValues("attachments") ?? []),
      ...removed.current.values()
    ]);

  return { onDescriptionChanged, onAttachmentRemoved, resolveSrc };
};
