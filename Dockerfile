FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage - hanya copy build output dan dependencies production
FROM node:18-alpine

WORKDIR /app

# Install serve globally dengan size lebih minimal
RUN npm install -g serve@14.2.5 --no-optional

# Copy dari builder hanya yang diperlukan
COPY --from=builder /app/build ./build
COPY --from=builder /app/package.json ./package.json
COPY .env .env

EXPOSE 3000

CMD ["serve", "-s", "build"]
