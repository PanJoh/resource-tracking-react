import { createAction, type PayloadAction } from "@reduxjs/toolkit";
import { Axios, AxiosError } from "axios";
import { call, fork, put, select, take, takeEvery } from "redux-saga/effects";
import { selectResource, setCreatingNewResource, setResource, setResrouceValue, unsetCreatingNewResource, type ResourceInfo} from "./resource-slice";
import { io } from "socket.io-client";
import { GetResourceResponseSchema, type CreateResourceRequest, type GetResourceResponse } from '@resource-tracking/dto';
import { createSocketIoEventChannel } from 'saga-socket-io';
import z from 'zod';
import { LogoutAction } from "./user-saga";
import { loadResourcesAction } from "./resources-saga";
import type { Store as JotaiStore } from "jotai";
import { userAtomFacade } from "jotai-state";



export const LoadResourceAction = createAction<string>('resource/load');
export const AddToResourceValueAction = createAction<number>('resource/value-add');
export const SubscribeToResourceAction = createAction<string>('resource/sub-to-value');
export const UnsubscribeFromResourceAction = createAction('resource/unsub-from-value');
export const CreateNewResourceAction = createAction<CreateResourceRequest>('resource/create');

type ResourceSagaContext = {
    httpClient: Axios;
    jotaiStore: JotaiStore;
}

export function createResourceSaga(httpClient: Axios, jotaiStore: JotaiStore) {
    const context: ResourceSagaContext = {
        httpClient,
        jotaiStore,
    };

    return function *() {
        yield takeEvery(LoadResourceAction, loadResourceSaga, context);
        yield takeEvery(AddToResourceValueAction, addToResourceValueSaga, context);
        yield takeEvery(SubscribeToResourceAction, subscribeToResourceValue, context);
        yield takeEvery(CreateNewResourceAction, createNewResourceSaga, context);
    }
}

async function addToResourceValueAsync(context: ResourceSagaContext, id: string, addent: number) {
    await context.httpClient.put(`/resources/${id}/value-add`, {
        addent,
    });
}

async function loadResourceAsync(context: ResourceSagaContext, action: PayloadAction<string>) {
    const rawResponse = await context.httpClient.get<unknown>(`/resources/${action.payload}`);
    const resource: z.ZodSafeParseResult<GetResourceResponse> = GetResourceResponseSchema.safeParse(rawResponse.data);

    return resource;
}

function *loadResourceSaga(context: ResourceSagaContext, action: PayloadAction<string>) {
    try {
        const resource: z.ZodSafeParseResult<GetResourceResponse> = yield call(loadResourceAsync, context, action);
    
        if (!resource.success) {
            console.error(resource.error);
            return;
        }
        yield put(setResource(resource.data));
    } catch (err) { 
    
        if (err instanceof AxiosError && err.status === 401) {
            yield put(LogoutAction());
            return;
        }

    }

}

function *addToResourceValueSaga(context: ResourceSagaContext, action: PayloadAction<number>) {
    const currentResource: ResourceInfo = yield select(selectResource);

    try {
        yield call(addToResourceValueAsync, context, currentResource.id, action.payload);
    } catch (err) {
        if (err instanceof AxiosError && err.status === 401) {
            yield put(LogoutAction());
        }
    }
}



function *subscribeToResourceValue(context: ResourceSagaContext, action: PayloadAction<string>) {
    const authToken: string | null | undefined = context.jotaiStore.get(userAtomFacade.authTokenAtom);

    if (!authToken) {
        return;
    }

    const socket = io('http://localhost:3000', {
        extraHeaders: {
            authorization: `Bearer ${authToken}`,
        },
    });


    socket.emit('sub-to-resource', action.payload)

    const dataChannel = createSocketIoEventChannel(socket, `value-change:${action.payload}`);

    yield takeEvery(dataChannel, resourceValueUpdateSaga);
    yield fork(loadResourceSaga, context, action);
    yield take(UnsubscribeFromResourceAction);
    dataChannel.close();
    socket.disconnect();
}

function *resourceValueUpdateSaga(dataJson: string) {
    const data = JSON.parse(dataJson);
    yield put(setResrouceValue({value: data.value, timeStamp: new Date(data.timeStamp)}));
    return;
}

async function createNewResourceAsync(context: ResourceSagaContext, data: CreateResourceRequest) {
    await context.httpClient.post('/resources', data);
}

function *createNewResourceSaga(context: ResourceSagaContext, action: PayloadAction<CreateResourceRequest>) {
    try {
        yield put(setCreatingNewResource());
        yield call(createNewResourceAsync, context, action.payload);
        yield put(loadResourcesAction());
    } catch (err) {
        if (err instanceof AxiosError && err.status === 401) {
            yield put(LogoutAction());
        }
    } finally {
        yield put(unsetCreatingNewResource());
    }
}