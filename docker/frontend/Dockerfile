FROM node:24

RUN mkdir /app
WORKDIR /app
COPY ./dist dist/
COPY ./assets assets/
COPY ./package.json .
COPY ./package-lock.json .
RUN npm i --omit=dev

CMD PORT=5173 node .