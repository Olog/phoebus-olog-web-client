import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { EntryEditor } from "./EntryEditor";
import { SubmitBackdrop } from "./SubmitBackdrop";
import {
  toLogBody,
  useSubmitLog
} from "@/features/log-editor/hooks/useSubmitLog";
import { ologApi } from "@/lib/ologApi";
import { useWebSockets } from "@/lib/WebSocketProvider";
import { useCustomSnackbar } from "@/hooks/useCustomSnackbar";
import { attachmentFromServer } from "@/utils/attachments";

export const EditLog = ({ log }) => {
  const { updatedLogEntryId, setUpdatedLogEntryId } = useWebSockets();
  const { enqueueSnackbar } = useCustomSnackbar();

  const [editLog] = ologApi.endpoints.editLog.useMutation();
  const { submit, inProgress } = useSubmitLog({
    mutation: editLog,
    action: "edit log entry",
    snackbarOptions: { variant: "error" },
    onFailure: () => setUpdatedLogEntryId(null)
  });

  useEffect(() => {
    if (
      updatedLogEntryId &&
      Number(updatedLogEntryId) === log?.id &&
      !inProgress
    ) {
      enqueueSnackbar(
        "This log entry has been updated. Please refresh the page.",
        {
          severity: "warning",
          autoHideDuration: null,
          id: log?.id
        }
      );
    }
  }, [inProgress, enqueueSnackbar, log?.id, updatedLogEntryId]);

  useEffect(() => {
    return () => {
      setUpdatedLogEntryId(null);
    };
  }, [setUpdatedLogEntryId]);

  const form = useForm({
    defaultValues: {
      attachments: []
    },
    values: {
      ...log,
      description: log.source || log.description,
      attachments: log.attachments?.map(attachmentFromServer) ?? [],
      level: { name: log.level, defaultLevel: false }
    }
  });

  const onSubmit = (formData) => {
    submit({ log: { id: log.id, ...toLogBody(formData) } });
  };

  return (
    <>
      <SubmitBackdrop open={inProgress} />
      <EntryEditor
        {...{
          form,
          title: `Edit Log "${log?.title}"`,
          onSubmit,
          isEditing: true,
          submitDisabled: !form.formState.isDirty
        }}
      />
    </>
  );
};
