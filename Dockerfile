FROM node:18-alpine

WORKDIR /app

# Copy package.json and install dependencies
# We use existing package.json which now includes node-cron
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Run the worker
CMD ["node", "index.js"]
