import { CssBaseline, ThemeProvider } from "@mui/material";
import { Provider } from "react-redux";
import { initialize, mswLoader } from "msw-storybook-addon";
import { store } from "../src/app/store";
import { theme } from "../src/config/theme";
import { defaultHandlers } from "../src/testing/mocks/handlers";

// Initialize MSW
initialize({}, defaultHandlers);

const preview = {
  parameters: {
    actions: { argTypesRegex: "^on[A-Z].*" },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/
      }
    }
  },
  decorators: [
    (Story) => (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Provider store={store}>
          <Story />
        </Provider>
      </ThemeProvider>
    )
  ],
  loaders: [mswLoader]
};

export default preview;
