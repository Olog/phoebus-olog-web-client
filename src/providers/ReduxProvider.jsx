import { Provider } from "react-redux";
import { store } from "features/store";

const ReduxProvider = ({ children, ...props }) => {
  return (
    <Provider
      store={store}
      {...props}
    >
      {children}
    </Provider>
  );
};
export default ReduxProvider;
