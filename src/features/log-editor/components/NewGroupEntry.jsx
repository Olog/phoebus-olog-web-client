import { useForm } from "react-hook-form";
import { EntryEditor } from "./EntryEditor";
import { SubmitBackdrop } from "./SubmitBackdrop";
import {
  toLogBody,
  useSubmitLog
} from "@/features/log-editor/hooks/useSubmitLog";
import { ologApi } from "@/lib/ologApi";

export const NewGroupEntry = ({ log }) => {
  const [createGroupEntry] = ologApi.endpoints.createLog.useMutation();
  const { submit, inProgress } = useSubmitLog({
    mutation: createGroupEntry,
    action: "create group entry"
  });

  // Starts from the parent entry, without its description and attachments
  const form = useForm({
    defaultValues: {
      attachments: []
    },
    values: {
      ...log,
      description: "",
      attachments: [],
      level: { name: log?.level, defaultLevel: false }
    }
  });

  const onSubmit = (formData) => {
    submit({ log: toLogBody(formData), replyTo: log.id });
  };

  return (
    <>
      <SubmitBackdrop open={inProgress} />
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
