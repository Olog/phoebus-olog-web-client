import { useEffect } from "react";
import { useForm } from "react-hook-form";
import useFormPersist from "react-hook-form-persist";
import { EntryEditor } from "./EntryEditor";
import { SubmitBackdrop } from "./SubmitBackdrop";
import {
  toLogBody,
  useSubmitLog
} from "@/features/log-editor/hooks/useSubmitLog";
import { ologApi } from "@/lib/ologApi";

export const CreateLog = () => {
  const [createLog] = ologApi.endpoints.createLog.useMutation();
  const { data: levels } = ologApi.endpoints.getLevels.useQuery();
  const defaultLevel = levels?.find((level) => level?.defaultLevel);

  const form = useForm({
    defaultValues: {
      attachments: []
    }
  });
  const { watch, setValue, getValues } = form;

  // Save/restore form data
  const { clear: clearFormData } = useFormPersist("entryEditorFormData", {
    watch,
    setValue,
    storage: window.localStorage,
    exclude: "attachments" // serializing files is unsupported due to security risks
  });

  // Not through useForm's values, which resets the form when the levels load
  // and would wipe the restored draft
  useEffect(() => {
    if (defaultLevel && !getValues("level")) {
      setValue("level", defaultLevel);
    }
  }, [defaultLevel, getValues, setValue]);

  const { submit, inProgress } = useSubmitLog({
    mutation: createLog,
    action: "create log entry",
    onSuccess: clearFormData
  });

  const onSubmit = (formData) => {
    submit({
      log: { ...toLogBody(formData), title: formData.title || "" }
    });
  };

  return (
    <>
      <SubmitBackdrop open={inProgress} />
      <EntryEditor
        {...{
          form,
          title: "New log entry",
          onSubmit
        }}
      />
    </>
  );
};
