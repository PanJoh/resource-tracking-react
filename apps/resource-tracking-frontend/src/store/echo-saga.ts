import { createAction, type PayloadAction } from "@reduxjs/toolkit";
import { eventChannel, type EventChannel } from "redux-saga";
import { call, put, select, spawn, take, takeEvery } from "redux-saga/effects";
import { io, Socket } from "socket.io-client"
import { setEchoMessage } from "./echo-slice";
import { selectAuthToken } from "./user-slice";


type EchoContext = {
    channel: EventChannel<string> | null;
    socket: Socket | null;
}

export const SubscribeToEcho = createAction('echo/subscribe');
export const InitzializeSocketIo = createAction('echo/initialize');
export const UnsubscribeFromEcho = createAction('echo/unsubscribe');
export const SendEchoMessage = createAction<string>('echo/send-message');
export const Connect = createAction('echo/connect');
export const Disconnect = createAction('echo/disconnect');


export function *echoSaga() {
    const context: EchoContext = { channel: null, socket: null};

    yield takeEvery(Connect, connectToSocket, context);
    yield takeEvery(SubscribeToEcho, subscribeToEchoSaga, context);
    yield takeEvery(UnsubscribeFromEcho, unsubscribeFromEcho, context);
    yield takeEvery(Disconnect, disconnectFromSocket, context);
    yield takeEvery(SendEchoMessage, sendMessage, context);
}

function sendMessage(context: EchoContext, action: PayloadAction<string>) {
    if (context.socket == null) {
        return;
    }

    context.socket.emit('echo', action.payload);
} 

function *connectToSocket(context: EchoContext) {
    if (context.socket != null) {
        return;
    }

    const authToken: string = yield select(selectAuthToken);
    context.socket = yield call(connectAsync, authToken);
}

function unsubscribeFromEcho(context: EchoContext) {
    if (context.channel == null) {
        return;
    }

    const channel = context.channel;
    context.channel = null;
    channel.close();
}

function *subscribeToEchoSaga(context: EchoContext) {
    if (context.socket == null) {
        return;
    }

    if (context.channel != null) {
        return;
    }

    context.channel = subscribeToEcho(context.socket);

    yield spawn(listenToEcho, context);
}

function disconnectFromSocket(context: EchoContext) {
    if (context.socket == null) {
        return;
    }

    unsubscribeFromEcho(context);

    const socket = context.socket;
    context.socket = null;
    socket.disconnect();
}

function connectAsync(authToken: string): Promise<Socket> {
    return new Promise(resolve => {
        const socket = io('http://localhost:3000/',{
            extraHeaders: {
                Authorization: `Bearer ${authToken}`,
            },
        });
        socket.on('connect', () => resolve(socket));
    })
}

function subscribeToEcho(socket: Socket) {
    return eventChannel<string>(emit => {
        socket.on('echo', msg => emit(msg));
        return () => socket.off('echo');
    });
}

function *listenToEcho(context: EchoContext) {
    const channel = context.channel;

    if (channel == null) {
        return;
    }

    while (true) {
        const msg: string = yield take(channel);
        yield put(setEchoMessage(msg));
    }
}

