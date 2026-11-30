# ==========================================
# Multi-Stage Dockerfile for JanVoice
# Builds React frontend and serves via Node.js Express backend
# ==========================================

# Stage 1: Build the React Client
FROM node:22-bookworm-slim AS client-builder
WORKDIR /app/client

# Install frontend dependencies
COPY client/package*.json ./
RUN npm install

# Build production assets
COPY client/ ./
RUN npm run build

# Stage 2: Production Server Runner
FROM node:22-bookworm-slim AS runner
WORKDIR /app

# Install native compilation dependencies for SQLite
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Install server dependencies
WORKDIR /app/server
COPY server/package*.json ./
RUN npm install --omit=dev

# Copy server application source code
COPY server/ ./

# Copy built frontend from Stage 1 into /app/client/dist
WORKDIR /app
COPY --from=client-builder /app/client/dist ./client/dist

# Copy settings
COPY settings.json ./settings.json

ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

# Start server (which serves API endpoints + static frontend)
WORKDIR /app/server
CMD ["node", "index.js"]
