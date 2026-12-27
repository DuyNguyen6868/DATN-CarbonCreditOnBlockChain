FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
# Giá trị NEXT_PUBLIC_* được ghi vào mã chạy trên trình duyệt: chỉ đặt dữ liệu công khai
ARG NEXT_PUBLIC_API_URL=/api
ARG NEXT_PUBLIC_EXPLORER=
ARG NEXT_PUBLIC_RPC_URL=
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:26-alpine
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
USER node
EXPOSE 3000
CMD ["node", "server.js"]
