# ---------------------------------------------------------------------------
# Stage 1 — build: Next.js build ra .next/standalone (output: "standalone").
# Base ghim alpine 3.22 (3.20 đã hết hỗ trợ, gói OS cũ nhiều CVE).
# ---------------------------------------------------------------------------
FROM node:22-alpine3.22 AS build
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,target=/root/.local/share/pnpm/store pnpm install --frozen-lockfile
# Biến lúc build: Next đóng băng vào bundle. Chỉ để giá trị công khai, KHÔNG để bí mật
# (ARG lộ trong docker history; ở đây an toàn vì stage build không vào image cuối).
ARG NEXT_PUBLIC_API_PREFIX=/api/v1
ARG API_SERVER_URL=http://server:5000
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
COPY . .
RUN pnpm run build

# ---------------------------------------------------------------------------
# Stage 2 — runtime: chỉ node và kết quả standalone.
# ---------------------------------------------------------------------------
FROM node:22-alpine3.22
# Vá gói OS, bỏ npm/npx/corepack/yarn (không cần lúc chạy, npm mang nhiều CVE).
RUN apk upgrade --no-cache \
 && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
           /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
           /usr/local/bin/yarn /usr/local/bin/yarnpkg /opt/yarn-*
ENV NODE_ENV=production
# Next standalone phải nghe 0.0.0.0 thì -p, healthcheck và container khác mới gọi được.
ENV HOSTNAME=0.0.0.0
WORKDIR /app
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
# Next ghi cache (tối ưu ảnh) vào .next/cache: tạo sẵn cho user node.
# Chạy read_only thì compose gắn tmpfs vào đây.
RUN mkdir -p .next/cache && chown node:node .next/cache
# Không chạy bằng root.
USER node
EXPOSE 3000
CMD ["node", "server.js"]
