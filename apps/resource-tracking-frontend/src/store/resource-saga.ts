import { createAction, type PayloadAction } from "@reduxjs/toolkit";
import type { Axios } from "axios";
import { call, put, select, take, takeEvery } from "redux-saga/effects";
import { selectResource, selectResourceValue, setResource, setResrouceValue, type Resource, type ResourceInfo, type ResourceValueInfo } from "./resource-slice";
import { io, type Socket } from "socket.io-client";
import { eventChannel } from "redux-saga";
import { selectAuthToken } from "./user-slice";


export const LoadResourceAction = createAction<string>('resource/load');
export const AddToResourceValueAction = createAction<number>('resource/value-add');
export const SubscribeToResourceAction = createAction<string>('resource/sub-to-value');
export const UnsubscribeFromResourceAction = createAction('resource/unsub-from-value');

type ResourceSagaContext = {
    httpClient: Axios;
    socket: Socket | null;
}


type ResourceDto = {
    id: string;
    name: string;
    unit: string;
    value: number;
    timeStamp: string;
}

export function createResourceSaga(httpClient: Axios) {
    const context: ResourceSagaContext = {
        httpClient,
        socket: null,
    };

    return function *() {
        yield takeEvery(LoadResourceAction, loadResourceSaga, context);
        yield takeEvery(AddToResourceValueAction, addToResourceValueSaga, context);
        yield takeEvery(SubscribeToResourceAction, subscribeToResourceValue, context);
    }
}

async function addToResourceValueAsync(context: ResourceSagaContext, id: string, addent: number) {
    await context.httpClient.put(`/resources/${id}/value-add`, {
        addent,
    });
}

async function loadResourceAsync(context: ResourceSagaContext, action: PayloadAction<string>) {
    const response = await context.httpClient.get<ResourceDto>(`/resources/${action.payload}`);
    const resourceDto = response.data;
    const resource: Resource = {
        ...resourceDto,
        timeStamp: new Date(resourceDto.timeStamp)
    }

    return resource;
}

function *loadResourceSaga(context: ResourceSagaContext, action: PayloadAction<string>) {
    const resource: Resource = yield call(loadResourceAsync, context, action);
    const currentResourceInfo: ResourceInfo | null = yield select(selectResource);
    const currentResourceValueInfo: ResourceValueInfo | null = yield select(selectResourceValue);

    if (currentResourceInfo == null || currentResourceInfo.id !== resource.id) {
        yield put(setResource(resource));
        return;
    }

    if (currentResourceValueInfo == null) {
        yield put(setResource(resource));
        return;
    }

    if (currentResourceValueInfo.timeStamp > resource.timeStamp) {
        yield put(setResource({
            ...resource,
            timeStamp: currentResourceValueInfo.timeStamp,
            value: currentResourceValueInfo.value,
        }));
        return;
    }

    yield put(setResource(resource));
}

function *addToResourceValueSaga(context: ResourceSagaContext, action: PayloadAction<number>) {
    const currentResource: ResourceInfo = yield select(selectResource);

    yield call(addToResourceValueAsync, context, currentResource.id, action.payload);
}

function connectAsync(authToken: string): Promise<Socket> {
    return new Promise(resolve => {
        const socket = io('http://localhost:3000', {
            extraHeaders: {
                authorization: `Bearer ${authToken}`,
            }
        });

        socket.on('connect', () => resolve(socket));
    })
}

function *subscribeToResourceValue(context: ResourceSagaContext, action: PayloadAction<string>) {
    if (context.socket != null) {
        return;
    }

    const authToken: string | null | undefined = yield select(selectAuthToken);

    if (!authToken) {
        return;
    }

    context.socket = yield call(connectAsync, authToken);

    const channel = eventChannel<{value: number, timeStamp: string}>(emit => {
        context.socket?.on(`value-change:${action.payload}`, data => emit(data));
        return () => {
            context.socket?.disconnect();
            context.socket = null;
        }
    });

    takeEvery(channel, resourceValueUpdateSaga, context);
    context.socket?.emit('sub-to-resource', action.payload);

    yield take(UnsubscribeFromResourceAction);
    channel.close();
}

function *resourceValueUpdateSaga(_context: ResourceSagaContext, data: {value: number, timeStamp: string}) {
    const currentResourceValueInfo: ResourceValueInfo = yield select(selectResourceValue);

    const timeStamp = new Date(data.timeStamp);
    if (timeStamp > currentResourceValueInfo.timeStamp) {
        yield put(setResrouceValue({timeStamp, value: data.value}));
    }

    return;
}