import { styled } from "@mui/material";
import MultiSelect from "../MultiSelect";

const LogbooksMultiSelect = styled(({ className, ...props }) => {
  return (
    <MultiSelect
      className={className}
      name="logbooks"
      label="Logbooks"
      pillKind="logbook"
      isMulti
      {...props}
    />
  );
})({});

export default LogbooksMultiSelect;
