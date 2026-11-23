# Base image: Node 22. focker.ir is an Iranian mirror of Docker Hub (Docker Hub returns 403 in Iran).
# Outside Iran:  docker compose build --build-arg BASE_IMAGE=node:22-alpine
ARG BASE_IMAGE=focker.ir/node:22-alpine
FROM ${BASE_IMAGE}

WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY package*.json ./
RUN npm install

COPY . .

# These values are baked into the site at build time.
# If left empty, the production defaults in next.config.mjs are used (API: https://bargyarsepehr.ir/api/...)
ARG NEXT_PUBLIC_API_URL=
ARG NEXT_PUBLIC_SITE_URL=https://bargyarsepehr.ir
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL} \
    NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}

RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "start"]
