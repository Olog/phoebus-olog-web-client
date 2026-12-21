import packageInfo from "../../package.json";

export const customization = {
  /**
   * The name of the "level" (legacy name) meta data field.
   */
  level: "Entry Type",

  defaultSortDirection: "down",

  /**
   * Default page size in search
   */
  defaultPageSize: 50,

  /**
   * Max total attachment upload size and individual file size (MB)
   */
  defaultMaxRequestSizeMb: 100,
  defaultMaxFileSizeMb: 50,

  /**
   * Base URL pointing to the Olog service. Required in order to support imbedded into the description (body) of a log entry.
   */
  BACKEND_URL: import.meta.env.VITE_APP_BACKEND_URL, // e.g. http://localhost:8080/Olog

  /**
   * Base URL for the websocket connection to the Olog service.
   */
  WEBSOCKET_BASE_URL: import.meta.env.VITE_APP_WEBSOCKET_BASE_URL, // e.g. ws://localhost:8080/Olog/web-socket
  SUPPORT_HREF: import.meta.env.VITE_APP_SUPPORT_HREF,
  VERSION: import.meta.env.VITE_APP_VERSION ?? packageInfo.version,
  SWAGGER_URL: import.meta.env.VITE_APP_SWAGGER_URL,

  APP_TITLE: import.meta.env.VITE_APP_APP_TITLE ?? "ESS Logbook"
};
