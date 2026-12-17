
FROM node:22-alpine

WORKDIR /app

# Copy backend package configuration
COPY apps/api/package*.json ./

# Install dependencies
RUN npm install

# Copy backend source
COPY apps/api/ .

# Compile TypeScript
RUN npm run build

# Application port
EXPOSE 5000

# Start backend
CMD ["npm", "start"]
