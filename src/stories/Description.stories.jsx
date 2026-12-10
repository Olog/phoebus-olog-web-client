import { Stack } from "@mui/material";
import { useForm } from "react-hook-form";
import { MemoryRouter } from "react-router-dom";
import { Description } from "components/log/EntryEditor/Description";

export default {
  title: "inputs/Description",
  component: Description
};

const Template = ({ description, ...props }) => {
  const form = useForm({ defaultValues: { description } });

  return (
    <MemoryRouter>
      <Stack padding={1}>
        <Description
          {...{ form }}
          {...props}
        />
      </Stack>
    </MemoryRouter>
  );
};

export const Default = (args) => <Template {...args} />;
Default.args = {
  isEditing: false
};

// The strikethrough can't be kept, so the editor notes that formatting may change
export const PrefilledMarkdown = (args) => <Template {...args} />;
PrefilledMarkdown.args = {
  isEditing: false,
  description: `## Beam on target

![Logo](logo192.png){width=96 height=96}

| Shift | Operator | Current |
| :---- | :------- | ------: |
| Day   | *Alice*  | 2.1 mA  |
| Night | **Bob**  | 1.9 mA  |

Morning restart ~~cancelled~~ moved to 10:00.`
};
