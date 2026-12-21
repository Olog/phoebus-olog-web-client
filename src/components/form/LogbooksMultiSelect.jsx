import { MultiSelect } from "./MultiSelect";

export const LogbooksMultiSelect = (props) => (
  <MultiSelect
    name="logbooks"
    label="Logbooks"
    pillKind="logbook"
    isMulti
    {...props}
  />
);
