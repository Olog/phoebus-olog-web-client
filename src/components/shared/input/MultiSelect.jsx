import { useController } from "react-hook-form";
import {
  Autocomplete,
  CircularProgress,
  TextField,
  styled
} from "@mui/material";
import { EntryPill } from "components/log/EntryPill";

const MultiSelect = styled(
  ({
    name,
    label,
    control,
    rules,
    className,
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

    return (
      <Autocomplete
        className={className}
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
            InputProps={{
              ...params.InputProps,
              endAdornment: (
                <>
                  {props?.loading ? (
                    <CircularProgress
                      color="inherit"
                      size={20}
                    />
                  ) : null}
                  {params.InputProps.endAdornment}
                </>
              )
            }}
          />
        )}
        renderTags={(value, getTagProps) =>
          value.map((option, index) => {
            const { key, ...tagProps } = getTagProps({ index });
            const optionLabel = getOptionLabel?.(option) ?? option;
            return (
              <EntryPill
                key={key}
                kind={pillKind}
                aria-label={optionLabel}
                {...tagProps}
              >
                {optionLabel}
              </EntryPill>
            );
          })
        }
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
        ListboxProps={{
          sx: {
            fontSize: ".95rem"
          }
        }}
        {...props}
      />
    );
  }
)({});

export default MultiSelect;
