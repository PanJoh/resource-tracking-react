import { cd, path, syncProcessCwd } from "zx";

syncProcessCwd(true);

const projectRoot = process.cwd();

await $`docker image rm resource-tracking-frontend:v1 || true`;

cd('apps/resource-tracking-frontend');
await $`npm run build`;

cd('../serve-frontend');
await $`npx tsc`;

await $`rm -r ${projectRoot}/out || true`;
await $`mkdir ${projectRoot}/out`;
await $`cp dist ${projectRoot}/out/dist -r`;
await $`cp package.json ${projectRoot}/out/package.json`;
await $`cp ../resource-tracking-frontend/dist ${projectRoot}/out/assets -r`;

cd(path.join(projectRoot, 'out'));
await $`npm i --omit=dev --package-lock-only`;
await $`npm ci`

await $`cp ${projectRoot}/docker/frontend/Dockerfile .`;
await $`docker build -t resource-tracking-frontend:v1 .`;