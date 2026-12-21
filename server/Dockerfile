# ---------------------------------------------------------------------------
# Stage 1 — build: đủ công cụ (pnpm, typescript) để biên dịch src -> dist.
# Base ghim alpine 3.22 (3.20 đã hết hỗ trợ, gói OS cũ nhiều CVE).
# ---------------------------------------------------------------------------
FROM node:22-alpine3.22 AS build
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,target=/root/.local/share/pnpm/store pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build
# Nạp bí mật từ compose secret rồi exec lệnh chính. Đặt cả ở stage này vì
# compose.dev.yaml chạy server từ đây; CI chạy test ở đây mà không có secret.
ENTRYPOINT ["sh", "/app/docker-entrypoint.sh"]

# ---------------------------------------------------------------------------
# Stage 2 — prod-deps: chỉ cài thư viện chạy (--prod).
# Tách riêng để pnpm/corepack và cache của nó (/root/.cache) ở lại stage này,
# không lọt vào image cuối (trước đây chiếm 42 lỗi HIGH/CRITICAL).
# ---------------------------------------------------------------------------
FROM node:22-alpine3.22 AS prod-deps
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,target=/root/.local/share/pnpm/store pnpm install --frozen-lockfile --prod

# ---------------------------------------------------------------------------
# Stage 3 — runtime: chỉ node, node_modules prod và dist.
# ---------------------------------------------------------------------------
FROM node:22-alpine3.22
# Vá gói OS tới bản mới nhất lúc build (image trên Docker Hub là ảnh chụp cũ).
# Bỏ npm, npx, corepack, yarn: lúc chạy không cần, và npm đi kèm mang nhiều CVE.
RUN apk upgrade --no-cache \
 && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack \
           /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
           /usr/local/bin/yarn /usr/local/bin/yarnpkg /opt/yarn-*
ENV NODE_ENV=production
WORKDIR /app
COPY --from=prod-deps /app/node_modules ./node_modules
COPY package.json ./
COPY --from=build /app/dist ./dist
COPY docker-entrypoint.sh ./
# winston ghi file vào logs/ (đường dẫn tương đối từ WORKDIR): tạo sẵn, giao cho user node.
# Chạy read_only thì compose gắn volume vào /app/logs; volume mới nhận quyền node từ thư mục này.
RUN mkdir logs && chown node:node logs
# Không chạy bằng root (Runtime Security, lớp 1).
USER node
ENTRYPOINT ["sh", "/app/docker-entrypoint.sh"]
CMD ["node", "dist/src/server.js"]
