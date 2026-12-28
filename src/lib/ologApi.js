import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { customization } from "@/config/customization";
import { attachmentToServer } from "@/utils/attachments";

export const TagTypes = {
  GetLogs: "GetLogs"
};

const SEARCH_PARAMS = [
  "query",
  "title",
  "desc",
  "properties",
  "start",
  "end",
  "level",
  "logbooks",
  "tags",
  "owner",
  "attachments",
  "from",
  "size",
  "sort",
  "tz"
];

const toLogDto = (log) => ({
  ...log,
  attachments: log.attachments.map(attachmentToServer)
});

// The entry, with a part named "files" for each attachment to upload
const toMultipart = (log) => {
  const formData = new FormData();
  log.attachments
    .filter(({ file }) => file)
    .forEach(({ file }) => formData.append("files", file, file.name));
  // A blob, otherwise the content type cannot be set
  formData.append(
    "logEntry",
    new Blob([JSON.stringify(toLogDto(log))], { type: "application/json" })
  );
  return formData;
};

export const ologApi = createApi({
  reducerPath: "ologApi",
  baseQuery: fetchBaseQuery({
    baseUrl: customization.BACKEND_URL, // e.g. http://localhost:8080/Olog
    credentials: "include", // send credentials with requests
    headers: {
      "X-Olog-Client-Info": `Olog Web ${customization.VERSION} on ${window.navigator.userAgent}`
    }
  }),
  tagTypes: Object.values(TagTypes),
  keepUnusedDataFor: 0, // Don't cache anything
  endpoints: (builder) => ({
    searchLogs: builder.query({
      query: (args) => ({
        url: "/logs/search",
        params: Object.fromEntries(SEARCH_PARAMS.map((key) => [key, args[key]]))
      }),
      providesTags: [TagTypes.GetLogs]
    }),
    getTags: builder.query({
      query: () => ({
        url: "/tags"
      })
    }),
    getLogbooks: builder.query({
      query: () => ({
        url: "/logbooks"
      })
    }),
    getLogHistory: builder.query({
      query: ({ id }) => ({
        url: `logs/archived/${id}`
      })
    }),
    getProperties: builder.query({
      query: () => ({
        url: "/properties"
      }),
      transformResponse: (res) => {
        return res?.filter((property) => property.name !== "Log Entry Group");
      }
    }),
    getLog: builder.query({
      query: ({ id }) => ({
        url: `/logs/${id}`
      }),
      providesTags: (result, error, { noInvalidate }) =>
        noInvalidate ? [] : [TagTypes.GetLogs]
    }),
    getLogGroup: builder.query({
      query: ({ groupId }) => ({
        url: `/logs?properties=Log Entry Group.id.${groupId}`
      }),
      providesTags: [TagTypes.GetLogs]
    }),
    createLog: builder.mutation({
      query: ({ log, replyTo }) => ({
        url: `/logs/multipart?markup=commonmark${replyTo ? `&inReplyTo=${replyTo}` : ""}`,
        method: "PUT",
        body: toMultipart(log),
        formData: true
      })
    }),
    editLog: builder.mutation({
      // Only an edit that adds files needs the multipart endpoint, which older
      // services lack
      query: ({ log }) =>
        log.attachments.some(({ file }) => file)
          ? {
              url: "/logs/multipart?markup=commonmark",
              method: "POST",
              body: toMultipart(log),
              formData: true
            }
          : {
              url: `/logs/${log.id}?markup=commonmark`,
              method: "POST",
              body: toLogDto(log)
            }
    }),
    getUser: builder.query({
      query: () => ({
        url: "/user"
      })
    }),
    login: builder.mutation({
      query: ({ username, password }) => {
        return {
          url: "/login",
          method: "POST",
          body: { username: username, password: password }
        };
      }
    }),
    logout: builder.mutation({
      query: () => ({
        url: "/logout",
        method: "GET" // yes this is a GET...
      })
    }),
    getServerInfo: builder.query({
      query: () => ({
        url: "/"
      })
    }),
    getLevels: builder.query({
      query: () => ({
        url: "/levels"
      })
    })
  })
});
