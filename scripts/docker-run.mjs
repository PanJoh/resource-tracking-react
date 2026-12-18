import { cd } from "zx";

let detached = false;

if (argv.d || argv.detached) {
    detached = true;
}

cd('docker');
await $`docker compose down`;
cd('..');

await $`./scripts/build-frontend-docker-image`;
await $`./scripts/build-backend-docker-image`;

cd('docker');

if (detached === true) {
    await $`docker compose up -d`
} else {
    await $`docker compose up`
}
