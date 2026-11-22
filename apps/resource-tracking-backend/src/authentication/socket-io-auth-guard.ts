import { inject, injectable } from "inversify";
import { AuthService } from "../services/AuthService.js";
import type { Socket } from "socket.io";
import { addUserToRequest } from "./socket-io-current-user.js";
import type { SocketIoHandlerMessageGuard } from "@panjoh/inversify-socket-io";


const BearerRegEx = /^Bearer (.+)$/


@injectable()
export class SocketIoAuthGuard implements SocketIoHandlerMessageGuard {
    constructor(@inject(AuthService) private readonly authService: AuthService) {}

    async canActivate(socket: Socket): Promise<boolean> {
        const request = socket.request;

        if (!request.headers.authorization) {
            socket.emit('err', 'no authorization header');
            return false;
        }

        const matches = BearerRegEx.exec(request.headers.authorization);

        if (matches == null) {
            socket.emit('err', 'invalide authorization header');
            return false;
        }

        const token = matches[1];

        const user = await this.authService.verify(token!);

        if (!user) {
            socket.emit('err', 'you are not authorized');
            return false;
        }

        addUserToRequest(request, user);
        
        return true;

    }
}
