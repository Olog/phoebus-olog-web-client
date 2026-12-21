import MuiThemeProvider from "../src/app/providers/MuiThemeProvider";
import ReduxProvider from "../src/app/providers/ReduxProvider";
import { initialize, mswLoader } from "msw-storybook-addon";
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
      <MuiThemeProvider>
        <ReduxProvider>
          <Story />
        </ReduxProvider>
      </MuiThemeProvider>
    )
  ],
  loaders: [mswLoader]
};

export default preview;
