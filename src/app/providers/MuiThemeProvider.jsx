import { CssBaseline, ThemeProvider } from "@mui/material";
import { theme } from "@/config/theme";

const MuiThemeProvider = ({ children, ...props }) => {
  return (
    <ThemeProvider
      theme={theme}
      {...props}
    >
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
};

export default MuiThemeProvider;
