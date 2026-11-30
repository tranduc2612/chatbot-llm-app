FROM node:24-alpine AS development-dependencies-env
COPY . /app
WORKDIR /app
RUN npm ci

FROM node:24-alpine AS production-dependencies-env
COPY ./package.json package-lock.json /app/
WORKDIR /app
RUN npm ci --omit=dev

FROM node:24-alpine AS build-env
COPY . /app/
COPY --from=development-dependencies-env /app/node_modules /app/node_modules
WORKDIR /app
RUN npm run build

FROM node:24-alpine
COPY ./package.json package-lock.json /app/
COPY --from=production-dependencies-env /app/node_modules /app/node_modules
COPY --from=build-env /app/build /app/build
WORKDIR /app
# Giá trị mặc định — ghi đè khi chạy: docker run -e API_BASE_URL=https://api.example.com/api/v1 ...
ENV NODE_ENV=production
ENV PORT=3000
ENV APP_ENV=production
ENV API_BASE_URL=http://localhost:8000/api/v1
EXPOSE 3000
CMD ["npm", "run", "start"]
