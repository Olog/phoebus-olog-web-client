import { useState } from "react";
import {
  Button,
  DialogActions,
  IconButton,
  InputAdornment,
  TextField
} from "@mui/material";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import { useController } from "react-hook-form";
import { DateTimePicker, pickersLayoutClasses } from "@mui/x-date-pickers";
import {
  usePickerContext,
  usePickerTranslations
} from "@mui/x-date-pickers/hooks";
import dayjs from "dayjs";
import { inputSx } from "@/components/form/TextInput";

const DATE_FORMAT = "YYYY-MM-DD HH:mm";

const CustomActionBar = ({ actions, className }) => {
  const localeText = usePickerTranslations();
  const { acceptValueChanges, cancelValueChanges, setValueToToday } =
    usePickerContext();

  if (!actions || actions.length === 0) {
    return null;
  }

  const buttons = actions?.map((actionType) => {
    switch (actionType) {
      case "cancel":
        return (
          <Button
            onClick={cancelValueChanges}
            key={actionType}
            variant="contained"
            color="secondary"
          >
            {localeText.cancelButtonLabel}
          </Button>
        );

      case "accept":
        return (
          <Button
            onClick={acceptValueChanges}
            key={actionType}
            variant="contained"
          >
            {localeText.okButtonLabel}
          </Button>
        );

      case "today":
        return (
          <Button
            onClick={setValueToToday}
            key={actionType}
            variant="contained"
            color="secondary"
          >
            Now
          </Button>
        );

      default:
        return null;
    }
  });

  return <DialogActions className={className}>{buttons}</DialogActions>;
};

const ButtonField = ({ id, "aria-label": ariaLabel }) => {
  const { disabled, setOpen, triggerRef } = usePickerContext();

  return (
    <IconButton
      variant="outlined"
      id={id}
      disabled={disabled}
      ref={triggerRef}
      aria-label={ariaLabel}
      onClick={() => setOpen((prev) => !prev)}
    >
      <CalendarMonthIcon
        sx={{ width: "1.4rem", height: "1.4rem" }}
        color={disabled ? "disabled" : "secondary"}
      />
    </IconButton>
  );
};

const ButtonDatePicker = ({ value, slots, ButtonFieldProps, ...props }) => {
  const [open, setOpen] = useState(false);

  // The picker keeps the unconfirmed selection itself; the key resets it when the
  // value changes from outside, e.g. by typing or resetting filters
  return (
    <DateTimePicker
      key={value}
      defaultValue={value ? dayjs(value) : null}
      slots={{
        field: ButtonField,
        actionBar: CustomActionBar,
        ...slots
      }}
      slotProps={{
        field: ButtonFieldProps,
        actionBar: {
          actions: ["today", "cancel", "accept"]
        },
        layout: {
          sx: {
            [`.${pickersLayoutClasses.actionBar}`]: {
              "button:first-of-type": {
                marginRight: "auto"
              }
            }
          }
        }
      }}
      open={open}
      onClose={() => setOpen(false)}
      onOpen={() => setOpen(true)}
      format={DATE_FORMAT}
      ampm={false}
      closeOnSelect
      disableFuture
      {...props}
    />
  );
};

export const DateTimeInput = ({
  name,
  label,
  form,
  rules,
  defaultValue,
  DatePickerProps,
  applyFilters,
  ...props
}) => {
  const { control, setValue, trigger } = form;
  const {
    field: { ...field },
    fieldState
  } = useController({ name, control, rules, defaultValue });

  const onAccept = (dayjsDate) => {
    if (dayjsDate) {
      setValue(name, dayjsDate.format(DATE_FORMAT), {
        shouldValidate: true
      });
      trigger(name === "start" ? "end" : "start");
      applyFilters();
    }
  };

  return (
    <TextField
      id={name}
      label={label}
      helperText={fieldState?.error?.message}
      error={fieldState?.error}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <ButtonDatePicker
                value={field.value ?? null}
                onAccept={onAccept}
                ButtonFieldProps={{
                  "aria-label": `Select Absolute ${label ?? "Date/Time"}`
                }}
                {...DatePickerProps}
              />
            </InputAdornment>
          )
        }
      }}
      {...field}
      value={field.value ?? ""}
      sx={inputSx}
      {...props}
    />
  );
};
