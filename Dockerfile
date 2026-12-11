FROM node:22-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY index.html vite.config.mjs ./
COPY content/ content/
COPY lib/ lib/
COPY src/ src/
COPY public/ public/
COPY scripts/ scripts/
COPY server/ server/
# 공개 빌드 설정(비밀 아님): HTML에 박힙니다. 비어 있으면 해당 태그를 넣지 않습니다.
ARG PUBLIC_BASE_URL
ARG GA4_MEASUREMENT_ID
ARG CLARITY_PROJECT_ID
ARG NAVER_SITE_VERIFICATION
RUN npm test && npm run build

FROM node:22-slim AS runtime
ARG GIT_SHA=""
ENV NOTE_GIT_SHA=${GIT_SHA} TZ=Asia/Seoul APP_PORT=8000 NODE_ENV=production
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
COPY package.json ./
RUN mkdir -p /app/data && chown -R 1000:1000 /app/data
USER 1000:1000
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 CMD node -e "fetch('http://127.0.0.1:8000/api/health',{signal:AbortSignal.timeout(3000)}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server/app.mjs"]
