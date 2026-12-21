import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCustomSnackbar } from "@/hooks/useCustomSnackbar";

export const toLogBody = (formData) => ({
  logbooks: formData.logbooks,
  tags: formData.tags,
  properties: formData.properties,
  title: formData.title,
  level: formData.level?.name,
  description: formData.description || "",
  attachments: formData.attachments || []
});

// Runs a create or edit mutation, opens the saved entry when it succeeds
// and reports a failure in a snackbar. `action` completes "Failed to ...".
export const useSubmitLog = ({
  mutation,
  action,
  snackbarOptions = { severity: "error" },
  onSuccess,
  onFailure
}) => {
  const [inProgress, setInProgress] = useState(false);
  const navigate = useNavigate();
  const { enqueueSnackbar } = useCustomSnackbar();

  const submit = (args) => {
    setInProgress(true);

    mutation(args)
      .unwrap()
      .then((data) => {
        onSuccess?.();
        setInProgress(false);
        navigate(`/logs/${data.id}`);
      })
      .catch((error) => {
        onFailure?.();
        setInProgress(false);
        enqueueSnackbar(
          `Failed to ${action}. Please try again later.`,
          snackbarOptions
        );
        console.error(`Failed to ${action}.`, error);
      });
  };

  return { submit, inProgress };
};
