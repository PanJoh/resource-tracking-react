import type { Socket } from "socket.io";
import { SocketIoAuthGuard } from "../authentication/socket-io-auth-guard.js";
import { Client, Data, SocketIoHandler, UseMessageGuard, type ISocketIoHandler } from "@panjoh/inversify-socket-io";
import { CurrentUserSocketIo } from "../authentication/socket-io-current-user.js";
import type { UserEntity } from "../entities/UserEntity.js";


@SocketIoHandler('echo')
@UseMessageGuard(SocketIoAuthGuard)
export class EchoHandler implements ISocketIoHandler {
    constructor() {}

    async handleEvent(@Client() client: Socket, @CurrentUserSocketIo() user: UserEntity, @Data() data: string): Promise<void> {
        if (!user) {
            return;
        }

        client.emit('echo', `Hello ${user.firstName}\nYou Sent: "${data}"`);
    }
}
