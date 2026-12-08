FROM node:22-alpine3.20 AS build
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,target=/root/.local/share/pnpm/store pnpm install --frozen-lockfile
ARG NEXT_PUBLIC_API_PREFIX=/api/v1
ARG API_SERVER_URL=http://server:5000
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
COPY . .
RUN pnpm run build

FROM node:22-alpine3.20
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
WORKDIR /app
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
