import { Axios } from 'axios';

export type DoRequestResponseResult<T> = {
    type: 'response';
    result: T;
}

export type DoRequestErrorResult = {
    type: 'error';
    err: unknown;
}

export type DoRequestResult<T> = DoRequestResponseResult<T> | DoRequestErrorResult;

export type DoRequestService = {
    doRequest: <T>(action: (axios: Axios) => T | Promise<T>) => Promise<DoRequestResult<T>>;
}


export function createHttpAccess(axios: Axios, errorHandlerr: (err: unknown) => void) {
    async function doRequest<T>(action: (axios: Axios) => T | Promise<T>): Promise<DoRequestResult<T>> {
        try {
            const result = await Promise.try(() => action(axios));
            return { type: 'response', result };
        } catch (err) {
            errorHandlerr(err);
            return { type: 'error', err};
        }
    }

    return { doRequest } as DoRequestService;
}