FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install mongodb
COPY . .
CMD ["node", "index.js"]
