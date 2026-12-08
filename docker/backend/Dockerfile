FROM node:24

RUN mkdir /app
WORKDIR /app
COPY ./dist dist/
COPY ./package.json .
COPY ./package-lock.json .
COPY .env .
RUN npm i --omit=dev

EXPOSE 3000
ENTRYPOINT [ "node", "." ]
