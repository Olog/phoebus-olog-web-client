import { MultiSelect } from "./MultiSelect";
import { customization } from "@/config/customization";

export const EntryTypeSelect = (props) => (
  <MultiSelect
    name="level"
    label={customization.level ?? "Entry type"}
    {...props}
  />
);
