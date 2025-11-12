FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm install --omit=dev

COPY prisma ./prisma/

RUN npx prisma generate

COPY . .

FROM node:22-alpine

WORKDIR /app

# Instala as dependências necessárias para o Puppeteer (Chromium) funcionar no Alpine
RUN apk add --no-cache chromium nss freetype harfbuzz ca-certificates ttf-freefont udev xvfb

ENV NODE_ENV=production

COPY --from=builder /app .

EXPOSE 3000

CMD [ "npm", "run", "start:prod" ]
