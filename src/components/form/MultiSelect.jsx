import { useController } from "react-hook-form";
import { Autocomplete, CircularProgress, TextField } from "@mui/material";
import { EntryPill } from "@/components/EntryPill";

export const MultiSelect = ({
  name,
  label,
  control,
  rules,
  options = [],
  onChange,
  getOptionLabel,
  isOptionEqualToValue,
  isMulti,
  pillKind = "type",
  ...props
}) => {
  const { field, fieldState } = useController({
    name,
    control,
    rules,
    defaultValue: isMulti ? [] : null
  });

  const renderPills = (value, getItemProps) =>
    value.map((option, index) => {
      const { key, ...itemProps } = getItemProps({ index });
      const optionLabel = getOptionLabel?.(option) ?? option;
      return (
        <EntryPill
          key={key}
          kind={pillKind}
          aria-label={optionLabel}
          {...itemProps}
        >
          {optionLabel}
        </EntryPill>
      );
    });

  return (
    <Autocomplete
      {...field}
      id={field.name}
      value={field.value}
      onChange={
        onChange
          ? (e, value) => onChange(field, value)
          : (e, value) => field.onChange(value)
      }
      options={options}
      getOptionLabel={getOptionLabel}
      isOptionEqualToValue={isOptionEqualToValue}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          error={Boolean(fieldState?.error)}
          helperText={
            fieldState.error ? `Error: ${fieldState?.error?.message}` : null
          }
          slotProps={{
            ...params.slotProps,
            input: {
              ...params.slotProps.input,
              endAdornment: (
                <>
                  {props?.loading ? (
                    <CircularProgress
                      color="inherit"
                      size={20}
                    />
                  ) : null}
                  {params.slotProps.input.endAdornment}
                </>
              )
            }
          }}
        />
      )}
      renderValue={isMulti ? renderPills : undefined}
      multiple={isMulti}
      filterSelectedOptions={isMulti}
      selectOnFocus
      clearOnBlur
      handleHomeEndKeys
      disablePortal
      sx={{
        "& .MuiFormLabel-root": {
          fontSize: ".9rem",
          top: "-4px"
        },
        "& .MuiInputLabel-shrink": { top: 0 },
        "& .MuiInputBase-root": { padding: "5px 9px", fontSize: ".9rem" },
        "& .MuiInputBase-input": { fontSize: ".9rem" },
        "& .MuiAutocomplete-popper": { fontSize: ".9rem" }
      }}
      slotProps={{
        listbox: {
          sx: {
            fontSize: ".95rem"
          }
        }
      }}
      {...props}
    />
  );
};
