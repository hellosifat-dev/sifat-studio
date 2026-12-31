FROM node:24-alpine AS build
WORKDIR /studio
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ARG NEXT_PUBLIC_SITE_URL=https://sifat-studio.sifat.codes
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL NEXT_TELEMETRY_DISABLED=1
RUN npm run typecheck && npm run build

FROM nginxinc/nginx-unprivileged:stable-alpine
COPY deploy/studio.conf /etc/nginx/conf.d/default.conf
COPY --from=build /studio/out /usr/share/nginx/html
EXPOSE 8080
