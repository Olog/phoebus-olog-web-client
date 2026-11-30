import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Backdrop, CircularProgress } from "@mui/material";
import { EntryEditor } from "../EntryEditor";
import { ologApi } from "api/ologApi";
import { useCustomSnackbar } from "src/hooks/useCustomSnackbar";

const cleanLog = (log) => {
  let cleanedLog = { ...log };
  cleanedLog.description = "";
  cleanedLog.attachments = [];
  return cleanedLog;
};

const NewGroupEntry = ({ log }) => {
  const [createInProgress, setCreateInProgress] = useState(false);
  const [createGroupEntry] = ologApi.endpoints.createLog.useMutation();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useCustomSnackbar();

  const form = useForm({
    defaultValues: {
      attachments: []
    },
    values: {
      ...cleanLog(log),
      level: { name: log?.level, defaultLevel: false }
    }
  });

  const onSubmit = async (formData) => {
    setCreateInProgress(true);
    const body = {
      logbooks: formData.logbooks,
      tags: formData.tags,
      properties: formData.properties,
      title: formData.title,
      level: formData.level?.name,
      description: formData.description || "",
      attachments: formData.attachments || []
    };
    createGroupEntry({ log: body, replyTo: log.id })
      .unwrap()
      .then((data) => {
        setCreateInProgress(false);
        navigate(`/logs/${data.id}`);
      })
      .catch((error) => {
        setCreateInProgress(false);
        enqueueSnackbar(
          "Failed to create group entry. Please try again later.",
          {
            severity: "error"
          }
        );
        console.error("Failed to create group entry.", error);
        return error;
      });
  };

  return (
    <>
      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={createInProgress}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
      <EntryEditor
        {...{
          form,
          title: `New group entry for "${log?.title}"`,
          onSubmit,
          submitDisabled: !form.formState.isDirty
        }}
      />
    </>
  );
};
export default NewGroupEntry;
