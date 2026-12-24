FROM node:18
WORKDIR /app
COPY package.json package-lock.json ./
COPY vendor vendor
RUN npm ci
COPY . .
RUN npx webpack --mode=production && rm -f build/js/*.map

FROM nginx:alpine
COPY --from=0 /app/build /usr/share/nginx/html
