import { END, type EventChannel, eventChannel } from "redux-saga";
import { io, Socket, type ManagerOptions, type SocketOptions } from "socket.io-client";

type Emitter<T> = (input: T | END) => void;

export function createSocketIoEventChannel<E extends {} | null>(socket: Socket, event: string): EventChannel<E> {
    return eventChannel(emit => {
        const eventHandler = (data: E) => emit(data); 

        socket.on(event, eventHandler);

        return () => {
            socket.off(event, eventHandler);
        };
    });
}