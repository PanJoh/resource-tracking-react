import type { Socket } from "socket.io";
import { Client, Data, IsString, SocketIoHandler, type ISocketIoHandler } from "@panjoh/inversify-socket-io";

@SocketIoHandler('unsub-from-resource')
export class ResourceValueUnsubscribeHandler implements ISocketIoHandler {
    handleEvent(@Client() client: Socket, @Data(IsString()) resourceId: string) {
        client.leave(`resource:${resourceId}`);
    }
}