FROM node:25-alpine@sha256:bdf2cca6fe3dabd014ea60163eca3f0f7015fbd5c7ee1b0e9ccb4ced6eb02ef4 AS base

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm@11.28.10

# Copy workspace dependency configuration files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json ./backend/

# Development stage
FROM base AS development
ENV NODE_ENV=development
# Install tsx globally for development hot-reloading
RUN npm install -g tsx@4.23.15
RUN pnpm install --ignore-scripts
# Set working directory to the backend workspace package
WORKDIR /app/backend
EXPOSE 3001
ENV CHOKIDAR_USEPOLLING=true
ENV WATCHPACK_POLLING=true
ENV TSX_DISABLE_CACHE=false
ENV DEBUG=tsx:*
CMD ["tsx", "watch", "--clear-screen=false", "src/index.ts"]

# Compilation/build stage for production
FROM base AS builder
ENV NODE_ENV=production
RUN pnpm install --ignore-scripts
COPY . .
WORKDIR /app/backend
RUN pnpm run build

# Production runtime stage (non-root: the app only needs its own files + temp/)
FROM base AS production
ENV NODE_ENV=production
RUN pnpm install --prod --ignore-scripts
COPY --from=builder /app/backend/dist ./backend/dist
COPY backend/.env.example ./backend/.env
RUN chown -R node:node /app
USER node
WORKDIR /app/backend
EXPOSE 3001
CMD ["sh", "-c", "node dist/index.js"]