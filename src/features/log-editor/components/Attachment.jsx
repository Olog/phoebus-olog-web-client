import CancelIcon from "@mui/icons-material/Cancel";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import { useState } from "react";
import {
  Box,
  IconButton,
  Paper,
  Stack,
  Typography,
  styled
} from "@mui/material";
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

const AttachmentPreview = ({ attachment }) => (
  <Stack
    sx={{
      flexGrow: 1,
      justifyContent: "center",
      alignItems: "center",
      maxWidth: "100%",
      maxHeight: "100%",
      overflow: "hidden",
      fontSize: "5rem",
      color: "gray"
    }}
  >
    {attachment.isImage ? (
      <img
        src={attachment.url}
        alt={attachment.filename}
        style={{ width: "100%", objectFit: "contain", overflow: "hidden" }}
      />
    ) : (
      <InsertDriveFileIcon
        titleAccess={`file: ${attachment.filename}`}
        fontSize="inherit"
      />
    )}
  </Stack>
);

export const Attachment = ({ attachment, onRemove, disabled }) => {
  const [showPreview, setShowPreview] = useState(false);

  return (
    <>
      <Stack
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
            onClick={onRemove}
            aria-label={`remove ${attachment.filename}`}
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

        <ImageContainer onClick={() => setShowPreview(true)}>
          <AttachmentPreview attachment={attachment} />
        </ImageContainer>
        <Box>
          <Caption>{attachment.filename}</Caption>
        </Box>
      </Stack>
      <Modal
        title={attachment.filename}
        content={
          <Stack sx={{ alignItems: "center" }}>
            <AttachmentPreview attachment={attachment} />
            {attachment.isImage ? null : (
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
