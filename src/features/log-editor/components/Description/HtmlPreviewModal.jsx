import { Modal } from "@/components/Modal";
import { CommonMark } from "@/components/CommonMark/CommonMark";

export const HtmlPreviewModal = ({
  commonmarkSrc,
  attachedFiles,
  showHtmlPreview,
  setShowHtmlPreview,
  useRemoteAttachments
}) => {
  return (
    <Modal
      open={showHtmlPreview}
      onClose={() => setShowHtmlPreview(false)}
      title="Description Preview"
      content={
        <CommonMark
          commonmarkSrc={commonmarkSrc}
          attachments={useRemoteAttachments ? undefined : attachedFiles}
        />
      }
      DialogProps={{
        fullWidth: true,
        maxWidth: "lg"
      }}
    />
  );
};
