import { MultiSelect } from "./MultiSelect";

export const TagsMultiSelect = (props) => (
  <MultiSelect
    name="tags"
    label="Tags"
    pillKind="tag"
    isMulti
    {...props}
  />
);
