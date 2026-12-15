# 한 Dockerfile로 user · admin 둘 다 빌드: --build-arg APP=user|admin
# 빌드 컨텍스트는 저장소 루트(.)여야 함
FROM node:24-alpine AS base
WORKDIR /repo

# 1) 의존성: 루트 package-lock.json 기준 npm ci (소스가 바뀌어도 캐시 재사용)
FROM base AS deps
COPY package.json package-lock.json ./
COPY apps/user/package.json apps/user/
COPY apps/admin/package.json apps/admin/
COPY packages/api/package.json packages/api/
RUN npm ci

# 2) 빌드: NEXT_PUBLIC_* 값은 빌드할 때 번들에 박힘
#    STRICT_BUILD=1: NEXT_PUBLIC_API_BASE_URL이 비면 스테이징 기본값 대신 빌드를 멈춤
FROM base AS build
ARG APP
ARG NEXT_PUBLIC_API_BASE_URL
ARG NEXT_PUBLIC_OPEN_API_DOCS_URL
ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL \
    NEXT_PUBLIC_OPEN_API_DOCS_URL=$NEXT_PUBLIC_OPEN_API_DOCS_URL \
    STRICT_BUILD=1 \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /repo/node_modules ./node_modules
COPY . .
RUN test -n "$APP" || (echo "--build-arg APP=user|admin 이 필요합니다" && exit 1)
RUN mkdir -p apps/$APP/public && npm run build -w $APP

# 3) 실행: standalone 결과물만 복사
FROM base AS runner
ARG APP
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    APP=$APP
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs
COPY --from=build --chown=nextjs:nodejs /repo/apps/$APP/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /repo/apps/$APP/.next/static ./apps/$APP/.next/static
COPY --from=build --chown=nextjs:nodejs /repo/apps/$APP/public ./apps/$APP/public
USER nextjs
EXPOSE 3000
# exec form은 변수를 풀지 않아 sh로 APP을 풀되, exec로 node가 PID 1이 되게 함
CMD ["sh", "-c", "exec node apps/$APP/server.js"]
