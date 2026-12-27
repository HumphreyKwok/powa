# Build the page, with all the tools
FROM node:26 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx tsc && npx vite build

# Keep only what the application needs
FROM node:26-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.ts migrate.ts add-user.ts ./
COPY src ./src
COPY migrations ./migrations
COPY --from=build /app/dist ./dist
ARG VERSION=local
ENV VERSION=$VERSION
USER node
CMD ["node", "server.ts"]
