import { type EventChannel, eventChannel } from "redux-saga";
import { Socket } from "socket.io-client";

export function createSocketIoEventChannel<E extends {} | null>(socket: Socket, event: string): EventChannel<E> {
    return eventChannel(emit => {
        const eventHandler = (data: E) => emit(data); 

        socket.on(event, eventHandler);

        return () => {
            socket.off(event, eventHandler);
        };
    });
}