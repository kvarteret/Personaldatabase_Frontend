FROM node:14-alpine AS build
WORKDIR /app

# Install build dependencies for node-sass
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm install

COPY . ./
RUN npm run build-prod

FROM nginx:stable-alpine AS production
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

RUN apk add jq

ARG APP_BUILD_DATE=some-date
ENV APP_BUILD_DATE=$APP_BUILD_DATE
ARG APP_BASE_URL=some-date
ENV APP_BASE_URL=$APP_BASE_URL

COPY docker-entrypoint.sh /
RUN ["chmod", "+x", "/docker-entrypoint.sh"]
ENTRYPOINT ["/docker-entrypoint.sh"]
CMD ["nginx", "-g", "daemon off;"]
