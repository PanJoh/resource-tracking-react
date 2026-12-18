import { cd, syncProcessCwd } from "zx";

syncProcessCwd(true);

const projectRoot = process.cwd();
await $`docker image rm resource-tracking-backend:v1 || true`;

cd('apps/resource-tracking-backend');
await $`npm run build:prod`;

await $`rm ${projectRoot}/out -r || true`;
await $`mkdir ${projectRoot}/out`;
await $`cp dist ${projectRoot}/out -r`;
await $`cp package.json ${projectRoot}/out`;
await $`cp .docker-run.env ${projectRoot}/out/.env`;

cd(`${projectRoot}/out`);
await $`cp ../docker/backend/Dockerfile .`;
await $`npm i --omit=dev --package-lock-only`;
await $`docker build -t resource-tracking-backend:v1 .`

console.log('here');