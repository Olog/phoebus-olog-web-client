import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  IconButton,
  Stack,
  Typography
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

const ModalTitle = ({ onClose, children }) => {
  return (
    <Stack
      sx={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "primary.main",
        color: "ologWhite.main",
        paddingX: 2,
        paddingY: 1
      }}
    >
      {typeof children === "string" ? (
        <Typography>{children}</Typography>
      ) : (
        <>{children}</>
      )}
      <IconButton
        variant="outlined"
        onClick={onClose}
        aria-label="Close Dialog"
        edge="end"
      >
        <CloseIcon
          fontSize="medium"
          color="ologWhite"
        />
      </IconButton>
    </Stack>
  );
};

export const Modal = ({
  title,
  content,
  actions,
  open,
  onClose,
  className,
  DialogProps = {}
}) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      {...DialogProps}
    >
      {title ? <ModalTitle onClose={onClose}>{title}</ModalTitle> : null}
      <DialogContent className={className}>
        {typeof content === "string" ? (
          <DialogContentText>{content}</DialogContentText>
        ) : (
          <>{content}</>
        )}
      </DialogContent>
      {actions ? <DialogActions>{actions}</DialogActions> : null}
    </Dialog>
  );
};
