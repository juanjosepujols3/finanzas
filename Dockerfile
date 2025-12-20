FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install --production
COPY web/package.json web/package-lock.json* ./web/
RUN npm --prefix web install

FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/web/node_modules ./web/node_modules
COPY . .
RUN npm --prefix web run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/src ./src
COPY --from=build /app/db ./db
COPY --from=build /app/web/dist ./web/dist
COPY --from=build /app/package.json ./package.json
EXPOSE 4000
CMD ["node", "src/index.js"]
