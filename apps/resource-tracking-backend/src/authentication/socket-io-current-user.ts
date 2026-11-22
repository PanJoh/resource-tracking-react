import type { Socket } from "socket.io";
import { createParamDecorator, type ParameterDecoratorHandler } from "@panjoh/inversify-socket-io";
import type { UserEntity } from "../entities/UserEntity.js";
import { IncomingMessage } from "node:http";

const requestToUserMap = new WeakMap<IncomingMessage, UserEntity>();

export function addUserToRequest(request: IncomingMessage, user: UserEntity) {
    requestToUserMap.set(request, user);
}

class CurrentUserSocketIoHandler implements ParameterDecoratorHandler<UserEntity> {
    get(client: Socket, data: any): UserEntity {
        return requestToUserMap.get(client.request)!;
    }
}

export const CurrentUserSocketIo = createParamDecorator(CurrentUserSocketIoHandler);
