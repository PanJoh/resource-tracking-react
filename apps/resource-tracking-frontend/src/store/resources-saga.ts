import { createAction } from "@reduxjs/toolkit";
import { type ResourcesPayload } from "@resource-tracking/dto";
import { AxiosError, type Axios } from "axios"
import { call, put, takeEvery } from "redux-saga/effects";
import { setResources, setResourcesLoading } from "./resources-slice";
import { setLoggedOut } from "./user-slice";

type ResourcesSagaContext = {
    httpClient: Axios;
}

class LoadResourceError {
    status: 'un-authorized' = 'un-authorized' as const;
}

export const loadResourcesAction = createAction('resources/load');

export function createResourcesSaga(httpClient: Axios) {
    const context: ResourcesSagaContext = {httpClient};

    return function *() {
        yield takeEvery(loadResourcesAction, loadResources, context);
    }
}


async function loadResourceAsync(context: ResourcesSagaContext) {
    try {
        const resources = await context.httpClient.get<ResourcesPayload>('/resources');
        return resources.data;

    } catch (err) {
        if (err instanceof AxiosError) {
            if (err.status === 401) {
                throw new LoadResourceError();
            }
        }

        throw err;
    }
}

function *loadResources(context: ResourcesSagaContext) {
    yield put(setResourcesLoading());
    try {
        const resources: ResourcesPayload = yield call(loadResourceAsync, context);
        yield put(setResources(resources));

    } catch (err) {
        if (err instanceof LoadResourceError && err.status === 'un-authorized') {
            yield put(setLoggedOut());
        }
    }
}