import CancelIcon from "@mui/icons-material/Cancel";
import { useState } from "react";
import {
  Box,
  IconButton,
  Paper,
  Stack,
  Typography,
  styled
} from "@mui/material";
import { ImageOrFile, isImage } from "@/components/ImageOrFile";
import { Modal } from "@/components/Modal";

const ImageContainer = styled("div")`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  overflow: hidden;
  background-color: rgba(0, 0, 0, 0.1);
  flex-grow: 1;

  &:hover {
    cursor: pointer;
  }
`;

const Caption = styled("figcaption")`
  font-style: italic;
  text-align: center;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 0.9rem;
`;

const StyledAttachmentImage = styled(ImageOrFile)`
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  overflow: hidden;
  flex-grow: 1;
`;

export const Attachment = ({
  attachment,
  removeAttachment,
  disabled,
  className
}) => {
  const [showPreview, setShowPreview] = useState(false);

  const previewImage = () => {
    setShowPreview(true);
  };

  const attachmentFileName = attachment?.file?.name ?? attachment?.filename;

  const image = (
    <StyledAttachmentImage
      attachment={attachment}
      disabled={disabled}
    />
  );

  return (
    <>
      <Stack
        className={className}
        component={Paper}
        variant="outlined"
        sx={{
          height: "160px",
          width: "160px",
          gap: 0.5,
          padding: 0.5,
          position: "relative"
        }}
      >
        {!disabled ? (
          <IconButton
            onClick={() => removeAttachment(attachment.file)}
            aria-label={`remove ${attachmentFileName}`}
            size="small"
            sx={{
              position: "absolute",
              zIndex: 99,
              top: -15,
              right: -15,
              color: (theme) => theme.palette.secondary.main
            }}
          >
            <CancelIcon />
          </IconButton>
        ) : null}

        <ImageContainer onClick={previewImage}>{image}</ImageContainer>
        <Box>
          <Caption>{attachmentFileName}</Caption>
        </Box>
      </Stack>
      <Modal
        title={attachmentFileName}
        content={
          <Stack sx={{ alignItems: "center" }}>
            {image}
            {isImage(attachment) ? null : (
              <Typography sx={{ fontStyle: "italic" }}>
                (No preview available)
              </Typography>
            )}
          </Stack>
        }
        open={showPreview}
        onClose={() => setShowPreview(false)}
      />
    </>
  );
};
