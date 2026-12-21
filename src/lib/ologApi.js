import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import customization from "@/config/customization";

export function ologClientInfoHeader() {
  return {
    "X-Olog-Client-Info":
      "Olog Web " + customization.VERSION + " on " + window.navigator.userAgent
  };
}

const ologApi = createApi({
  reducerPath: "ologApi",
  baseQuery: fetchBaseQuery({
    baseUrl: customization.BACKEND_URL, // e.g. http://localhost:8080/Olog
    credentials: "include", // send credentials with requests
    headers: { ...ologClientInfoHeader() }
  }),
  keepUnusedDataFor: 0, // Don't cache anything
  endpoints: (builder) => ({
    searchLogs: builder.query({
      query: ({
        query,
        title,
        desc,
        properties,
        start,
        end,
        level,
        logbooks,
        tags,
        owner,
        attachments,
        from,
        size,
        sort,
        tz
      }) => {
        return {
          url: "/logs/search",
          params: {
            query,
            title,
            desc,
            properties,
            start,
            end,
            level,
            logbooks,
            tags,
            owner,
            attachments,
            from,
            size,
            sort,
            tz
          }
        };
      }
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
    getArchivedLogbooks: builder.query({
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
      })
    }),
    getLogGroup: builder.query({
      query: ({ groupId }) => ({
        url: `/logs?properties=Log Entry Group.id.${groupId}`
      })
    }),
    createLog: builder.mutation({
      query: ({ log, replyTo }) => {
        const bodyFormData = new FormData();

        // Append all files. Each is added with name "files", and that is actually OK
        if (log.attachments && log.attachments.length > 0) {
          for (let i = 0; i < log.attachments.length; i++) {
            bodyFormData.append(
              "files",
              log.attachments[i].file,
              log.attachments[i].file.name
            );
          }
        }
        // Log entry must be added as JSON blob, otherwise the content type cannot be set.
        bodyFormData.append(
          "logEntry",
          new Blob([JSON.stringify(log)], { type: "application/json" })
        );

        return {
          url: `/logs/multipart?markup=commonmark${replyTo ? `&inReplyTo=${replyTo}` : ""}`,
          method: "PUT",
          body: bodyFormData,
          formData: true
        };
      }
    }),
    editLog: builder.mutation({
      query: ({ log }) => ({
        url: `/logs/${log.id}?markup=commonmark`,
        method: "POST",
        body: log
      })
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

export const TagTypes = {
  GetLogs: "GetLogs"
};

const enhancedApiWithTags = ologApi.enhanceEndpoints({
  addTagTypes: Object.values(TagTypes),
  endpoints: {
    searchLogs: {
      providesTags: [TagTypes.GetLogs]
    },
    getLogGroup: {
      providesTags: [TagTypes.GetLogs]
    },
    getLog: {
      providesTags: (result, error, { noInvalidate }) =>
        noInvalidate ? [] : [TagTypes.GetLogs]
    }
  }
});

export { enhancedApiWithTags as ologApi };
