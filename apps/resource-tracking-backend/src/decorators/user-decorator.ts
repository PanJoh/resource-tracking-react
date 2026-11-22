import { createCustomParameterDecorator } from "@inversifyjs/http-core";

export const CurrentUser = () => createCustomParameterDecorator(
    (request: Express.Request) => request.user,
);