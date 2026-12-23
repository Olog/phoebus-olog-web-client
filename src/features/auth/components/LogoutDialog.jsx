import { useEffect, useState } from "react";
import { Alert, Button, Stack, Typography } from "@mui/material";
import { Modal } from "@/components/Modal";
import { ologApi } from "@/lib/ologApi";
import { useShowLogout } from "@/lib/auth";

export const LogoutDialog = () => {
  const [logoutErrorMessage, setLogoutErrorMessage] = useState("");
  const [logout, { isSuccess, error }] = ologApi.endpoints.logout.useMutation();
  const { showLogout, setShowLogout } = useShowLogout();

  const hideLogout = () => {
    setLogoutErrorMessage("");
    setShowLogout(false);
  };

  // On logout success, close dialog
  useEffect(() => {
    if (isSuccess) {
      setShowLogout(false);
    }
  }, [isSuccess, setShowLogout]);

  // On error, update error message
  useEffect(() => {
    if (error) {
      if (error.status === "FETCH_ERROR") {
        setLogoutErrorMessage("Logout failed. Unable to connect to service.");
      }
    }
  }, [error]);

  return (
    <Modal
      open={showLogout}
      onClose={hideLogout}
      title="Log out?"
      content={
        <Stack
          component="form"
          sx={{
            gap: 1,
            paddingY: 1
          }}
        >
          <Typography>Would you like to logout?</Typography>
          {logoutErrorMessage ? (
            <Alert severity="error">{logoutErrorMessage}</Alert>
          ) : null}
        </Stack>
      }
      actions={
        <>
          <Button
            variant="outlined"
            onClick={hideLogout}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={logout}
          >
            Logout
          </Button>
        </>
      }
      DialogProps={{
        maxWidth: "sm"
      }}
    />
  );
};
