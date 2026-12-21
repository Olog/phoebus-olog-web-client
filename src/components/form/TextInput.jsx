import { useController } from "react-hook-form";
import { TextField } from "@mui/material";

export const inputSx = {
  "& .MuiFormLabel-root": {
    fontSize: ".9rem",
    top: "-4px"
  },
  "& .MuiInputLabel-shrink": { top: 0 },
  "& .MuiInputBase-input": { padding: "12.5px 15px", fontSize: ".9rem" }
};

export const TextInput = ({
  name,
  label,
  control,
  rules,
  defaultValue,
  inputRef,
  onBlur,
  sx,
  ...props
}) => {
  const { field, fieldState } = useController({
    name,
    control,
    rules,
    defaultValue
  });

  return (
    <TextField
      id={name}
      label={label}
      helperText={fieldState?.error?.message}
      error={Boolean(fieldState?.error)}
      inputRef={(e) => {
        field.ref(e);
        if (inputRef) {
          inputRef.current = e;
        }
      }}
      sx={[inputSx, ...(Array.isArray(sx) ? sx : [sx])]}
      {...field}
      {...props}
      onBlur={(e) => {
        field.onBlur(e);
        onBlur?.(e);
      }}
    />
  );
};
