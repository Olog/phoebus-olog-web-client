import CancelIcon from "@mui/icons-material/Cancel";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import { useState } from "react";
import { useWatch } from "react-hook-form";
import { IconButton, Paper, Stack, Typography, styled } from "@mui/material";
import { Modal } from "@/components/Modal";
import { TextInput } from "@/components/form/TextInput";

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

export const Attachment = ({
  attachment,
  control,
  displayNameField,
  onRemove
}) => {
  const displayName = useWatch({ control, name: displayNameField });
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

        <ImageContainer onClick={() => setShowPreview(true)}>
          <AttachmentPreview attachment={attachment} />
        </ImageContainer>
        <TextInput
          name={displayNameField}
          control={control}
          defaultValue=""
          size="small"
          placeholder={attachment.filename}
          slotProps={{
            htmlInput: {
              "aria-label": `display name for ${attachment.filename}`
            }
          }}
          sx={{ "& .MuiInputBase-input": { padding: "4px 6px" } }}
        />
      </Stack>
      <Modal
        title={displayName || attachment.filename}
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
