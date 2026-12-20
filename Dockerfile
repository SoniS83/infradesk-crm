# Stage 1: Build the frontend
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build


# Stage 2: Production server
FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /app/server.mjs ./server.mjs
COPY --from=build /app/dist ./dist
COPY --from=build /app/public ./public

# Persistent data directory and permissions
RUN mkdir -p /app/data /app/public/uploads/avatars \
    && chown -R node:node /app/data /app/public/uploads

ENV PORT=3012
ENV HOST=0.0.0.0
ENV DATA_DIR=/app/data

EXPOSE 3012

USER node

CMD ["node", "server.mjs"]