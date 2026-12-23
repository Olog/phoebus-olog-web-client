FROM node:24.24.0-alpine AS builder

LABEL maintainer="te-hung.tseng@ess.eu"
WORKDIR /usr/src/phoebus-olog-web-client
COPY . .
RUN npm ci
RUN npm run build --force

FROM nginx:1.30.9-alpine

COPY docker/default.conf /etc/nginx/conf.d
COPY --from=builder /usr/src/phoebus-olog-web-client/build /usr/share/nginx/html/

COPY --chmod=755 env.sh /docker-entrypoint.d/env.sh
ENTRYPOINT ["/docker-entrypoint.sh"]

EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
