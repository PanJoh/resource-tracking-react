
await $`docker stop resource-tracking-frontend || true`;
await $`docker rm resource-tracking-frontend || true`;

await $`./scripts/build-frontend-docker-image`;
await $`docker run -p 5173:5173 --env PORT=5173 --name resource-tracking-frontend resource-tracking-frontend:v1`;
