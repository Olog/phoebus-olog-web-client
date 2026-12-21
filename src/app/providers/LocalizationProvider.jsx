import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider as MuiLocalizationProvider } from "@mui/x-date-pickers";

const LocalizationProvider = ({ children, ...props }) => {
  return (
    <MuiLocalizationProvider
      dateAdapter={AdapterDayjs}
      {...props}
    >
      {children}
    </MuiLocalizationProvider>
  );
};
export default LocalizationProvider;
