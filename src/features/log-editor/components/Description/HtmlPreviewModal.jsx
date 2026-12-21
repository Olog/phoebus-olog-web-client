import { useEffect, useState } from "react";
import Modal from "@/components/Modal";
import { CommonMark } from "@/components/CommonMark/CommonMark";
import { parseEmbeddedImages } from "@/utils/parseEmbeddedImages";

const HtmlPreviewModal = ({
  commonmarkSrc,
  attachedFiles,
  showHtmlPreview,
  setShowHtmlPreview,
  useRemoteAttachments
}) => {
  const [modifiedPreviewContent, setModifiedPreviewContent] =
    useState(commonmarkSrc);

  useEffect(() => {
    if (!useRemoteAttachments) {
      setModifiedPreviewContent(
        parseEmbeddedImages(commonmarkSrc, attachedFiles)
      );
    }
  }, [commonmarkSrc, attachedFiles, useRemoteAttachments]);

  return (
    <Modal
      open={showHtmlPreview}
      onClose={() => setShowHtmlPreview(false)}
      title="Description Preview"
      content={
        <CommonMark
          commonmarkSrc={modifiedPreviewContent}
          isPreview
        />
      }
      DialogProps={{
        fullWidth: true,
        maxWidth: "lg"
      }}
    />
  );
};

export default HtmlPreviewModal;
