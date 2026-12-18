
const projectRoot = process.cwd();

await $`docker stop resource-tracking-backend || true`;
await $`docker rm resource-tracking-backend || true`;

await $`./scripts/build-backend-docker-image`

await $`docker run -p 3000:3000 --env PORT=5173--net resource-tracking --name resource-tracking-backend resource-tracking-backend:v1`;