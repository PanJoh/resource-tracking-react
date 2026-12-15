import { vi, describe, test, afterEach, beforeEach, expect } from 'vitest';
import { Axios } from 'axios';
import { atom, createStore, type Store } from 'jotai';
import { initializeResourceStore, resourceAtomFacade, type ResourceInfo } from './resource';
import type { DoRequestResult } from 'axios-http-access';
import type { CreateResourceRequest, GetResourceResponse } from '@resource-tracking/dto';

const axiosMock = new Axios();


const DoRequestServiceMock = {
    doRequest: vi.fn().mockImplementation(async (handler: (httpClient: Axios) => Promise<unknown>) => {
        try {
            const handlerResult = await handler(axiosMock);
            return { type: 'response', result: handlerResult} as DoRequestResult<unknown>;

        } catch (err) {
            return { type: 'error', err} as DoRequestResult<unknown>;
        }


    }), 
};

const onResourceCreatedMock = vi.fn();
const onResourceDeletedMock = vi.fn();

const ioMocks = vi.hoisted(() => {
    const onMock = vi.fn();
    const offMock = vi.fn();
    const emitMock = vi.fn();
    const disconnectMock = vi.fn();

    const ioMock = vi.fn().mockImplementation(() => ({
        on: onMock,
        off: offMock,
        emit: emitMock,
        disconnect: disconnectMock,
    }));

    return {
        ioMock,
        onMock,
        offMock,
        emitMock,
        disconnectMock,
    };
});

const authTokenAtom = await vi.hoisted(async () => {
    const jotaiModule = await import('jotai');
    return jotaiModule.atom('some-auth-token');
});

vi.mock('./user', async (importOiginal) => {
    const mod = await importOiginal<{userAtomFacade: object}>();

    return {
        ...mod,
        userAtomFacade: {
            ...mod.userAtomFacade,
            authTokenAtom,
        },
    };
});

vi.mock('socket.io-client', async (importOriginal) => {
    const mod = await importOriginal<object>();

    return {
        ...mod,
        io: ioMocks.ioMock,
    };
});

describe('resource atoms unit tests', () => {
    let store: Store;
    
    afterEach(() => {
        vi.clearAllMocks();
    });

    beforeEach(() => {
        store = createStore();
        
        const axiosNullResponse = {
            data: null,
        };
        

        vi.spyOn(axiosMock, 'get').mockImplementation(() => Promise.resolve(null));
        vi.spyOn(axiosMock, 'post').mockImplementation(() => Promise.resolve(null));
        vi.spyOn(axiosMock, 'put').mockImplementation(() => Promise.resolve(null));

        initializeResourceStore(store, DoRequestServiceMock, onResourceCreatedMock, onResourceDeletedMock);
    });

    async function fetchResourceHelper(testResource: GetResourceResponse) {
        const fetchResourceResponse = { data: testResource};
        vi.mocked(axiosMock.get).mockImplementation(() => Promise.resolve(fetchResourceResponse));
        await store.set(resourceAtomFacade.fetchResourceAtom, '12345');
    }

    test('current resource should be null', () =>{
        const resourceInfo = store.get(resourceAtomFacade.resourceInfoAtom);
        const resourceValueInfo = store.get(resourceAtomFacade.resourceValueAtom);

        expect(resourceInfo).toBe(null);
        expect(resourceValueInfo).toBe(null);
    });

    test('fetch resource atom works correctly', async () => {
        const timeStampDate = new Date();
        const testResourceResponseData = {
            id: '12345',
            name: 'some resource',
            unit: 'u',
            value: 10,
            timeStamp: timeStampDate.toISOString(),
        };

        const testResourceResponse = { data: testResourceResponseData };

        vi.mocked(axiosMock.get).mockImplementation(() => Promise.resolve(testResourceResponse));

        await store.set(resourceAtomFacade.fetchResourceAtom, '12345');

        const actualResourceInfo = store.get(resourceAtomFacade.resourceInfoAtom)
        const actualResourceVaueInfo = store.get(resourceAtomFacade.resourceValueAtom);

        expect(axiosMock.get).toHaveBeenCalledWith('/resources/12345');
        expect(actualResourceInfo).toStrictEqual({
            id: '12345',
            name: 'some resource',
            unit: 'u',
        });
        expect(actualResourceVaueInfo).toStrictEqual({
            value: 10,
            timeStamp: timeStampDate,
        });
    });

    test('create resource', async () => {
        const resource: CreateResourceRequest = {
            name: 'some resource',
            unit: 'u',
            value: 10,
        };

        await store.set(resourceAtomFacade.createResourceAtom, resource);

        expect(axiosMock.post).toHaveBeenCalledWith('/resources', resource);
        expect(onResourceCreatedMock).toHaveBeenCalled();
    });

    test('update resource', async () => {
        const testResource: GetResourceResponse = {
            name: 'some resource',
            id: '12345',
            value: 10,
            unit: 'u',
            timeStamp: new Date(),
        };

        await fetchResourceHelper(testResource);



        const addent = 20;
        const upDateResourceRequest = { addent };

        vi.mocked(axiosMock.put).mockImplementation(() => Promise.resolve());

        await store.set(resourceAtomFacade.updateResourceValueAtom, addent);

        expect(axiosMock.put).toHaveBeenCalledWith(`/resources/${testResource.id}/value-add`, upDateResourceRequest);
    });

    test('subscribe to resource', () => {
        let valueHandler: (dataJson: string) => void;
        let connectHandler: () => void;

        ioMocks.onMock.mockImplementation((event: string, handler: (...args: unknown[]) => void) => {
            if (event === `value-change:1234`) {
                valueHandler = handler
                return;
            }

            if (event === 'connect') {
                connectHandler = handler;
            }
        });

        const testResource = {
            id: '1234',
            name: 'some resource',
            unit: 'u',
            value: 10,
            timeStamp: new Date(),
        } as GetResourceResponse;

        vi.mocked(axiosMock.get).mockImplementation(() => Promise.resolve({data: testResource}));

        store.set(resourceAtomFacade.subscribeToResourceAtom, '1234');

        expect(ioMocks.onMock).toHaveBeenCalled();

        expect(valueHandler!).toBeTruthy();
        expect(connectHandler!).toBeTruthy();

        connectHandler!();

        expect(ioMocks.emitMock).toHaveBeenCalledWith('sub-to-resource', '1234');

        const timeStamp = new Date();

        const oldValueInfo = store.get(resourceAtomFacade.resourceValueAtom);

        expect(oldValueInfo?.value).not.toBeDefined();

        valueHandler!(JSON.stringify({value: 30, timeStamp}))

        const valueInfo = store.get(resourceAtomFacade.resourceValueAtom);

        expect(valueInfo?.timeStamp).toStrictEqual(timeStamp);
        expect(valueInfo?.value).toEqual(30);

        store.set(resourceAtomFacade.unsubFromResourceAtom);

        expect(ioMocks.offMock).toHaveBeenCalledWith(`value-change:1234`, valueHandler!);
        expect(ioMocks.disconnectMock).toHaveBeenCalled();
    });
});