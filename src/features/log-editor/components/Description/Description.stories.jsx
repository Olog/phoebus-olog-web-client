import { Stack } from "@mui/material";
import { useForm } from "react-hook-form";
import { Description } from "./Description";

export default {
  title: "inputs/Description",
  component: Description
};

const Template = (props) => {
  const form = useForm();

  return (
    <Stack sx={{ padding: 1 }}>
      <Description
        {...{ form }}
        {...props}
      />
    </Stack>
  );
};

export const Default = (args) => <Template {...args} />;
Default.args = {
  attachmentsDisabled: false
};
