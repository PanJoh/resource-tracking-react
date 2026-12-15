import type { Container } from "inversify";
import { ParseAddToResourceRequest } from "./add-to-resource-request.js";
import { ParseSignUpRequest } from "./sign-up-request.js";
import { ParseLoginRequest } from "./login-request.js";
import { ParseCreateResourceRequest } from "./create-resource-reqeust.js";
import { ParseUpdateResourceRequest } from "./update-resource-request.js";

export function addDtoPipes(container: Container) {
    container.bind(ParseAddToResourceRequest).toSelf();
    container.bind(ParseSignUpRequest).toSelf();
    container.bind(ParseLoginRequest).toSelf();
    container.bind(ParseCreateResourceRequest).toSelf();
    container.bind(ParseUpdateResourceRequest).toSelf();
}