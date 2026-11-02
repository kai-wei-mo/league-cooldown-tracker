# syntax=docker/dockerfile:1

FROM node:22-alpine AS build

WORKDIR /app

ARG APP_VERSION=
ENV APP_VERSION=$APP_VERSION

COPY web/package.json web/package-lock.json ./web/
RUN npm ci --prefix web

COPY web ./web
COPY assets ./assets

RUN npm run build --prefix web

FROM nginx:1.27-alpine AS production

COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/web/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1

CMD ["nginx", "-g", "daemon off;"]
