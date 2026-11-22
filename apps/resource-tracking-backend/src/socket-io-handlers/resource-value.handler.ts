import type { Socket } from "socket.io";
import { SocketIoAuthGuard } from "../authentication/socket-io-auth-guard.js";
import { Client, Data, IsString, SocketIoHandler, UseMessageGuard, type ISocketIoHandler } from "@panjoh/inversify-socket-io";
import type { UserEntity } from "../entities/UserEntity.js";
import { inject } from "inversify";
import { ResourceService } from "../services/ResourceService.js";
import { CurrentUserSocketIo } from "../authentication/socket-io-current-user.js";

@SocketIoHandler('sub-to-resource')
@UseMessageGuard(SocketIoAuthGuard)
export class ResourceValueSubscribeHandler implements ISocketIoHandler {
    constructor(@inject(ResourceService) private readonly resourceService: ResourceService) {}

    async handleEvent(@Client() client: Socket, @CurrentUserSocketIo() user: UserEntity, @Data(IsString()) resourceId: string) {
        if (!this.resourceService.canUserAccessResource(resourceId, user)) {
            client.emit('authorization-error', `Not authorized to access resource with id: ${resourceId}`);
            return;
        }

        client.join(`resource:${resourceId}`);
    }
}