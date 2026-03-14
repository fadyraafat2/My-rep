FROM node:18-alpine

WORKDIR /app

# Copy package files first for layer caching
COPY package*.json ./

RUN npm ci

# Copy rest of source
COPY . .

# Run as non-root user
USER node

CMD ["node", "src/index.js"]
