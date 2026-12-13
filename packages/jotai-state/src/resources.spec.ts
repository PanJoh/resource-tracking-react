import { vi, describe, test, beforeEach, afterEach, expect} from 'vitest';
import { Axios } from 'axios';
import type { DoRequestService } from 'axios-http-access';
import { createStore, type Store } from 'jotai';
import { initializeResourceStore } from './resource';
import { initializeResourcesStore, resourcesAtomFacade } from './resources';
import type { ResourcesPayload } from '@resource-tracking/dto';

const axios = new Axios()

const axiosMock = {
    ...axios,
    get: vi.fn(),
} as unknown as Axios;

const doRequestServiceMock: DoRequestService = {
    doRequest: vi.fn().mockImplementation(async (handler: (httpCLient: Axios) => Promise<unknown>) => {
        try {
            const handlerResult = await handler(axiosMock);
            return {type: 'response', result: handlerResult};
        } catch (err) {
            return { type: 'error', err};
        }
    }),
};

describe('resorces atoms unit tests', () => {
    let store: Store;
    beforeEach(() => {
        store = createStore();
        initializeResourcesStore(store, doRequestServiceMock);
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    test('should be an empty array in the beginning', () => {
        const resources = store.get(resourcesAtomFacade.resourcesAtom);

        expect(resources).toBeDefined();
        expect(resources.length).toBe(0);
    });

    test('shell fetch test resources', async () => {
        const testResources: ResourcesPayload =[
            {
                id: '12345',
                name: 'some resource',
                unit: 'u',
                value: 10,
                timeStamp: new Date(),
            },
        ];

        const {promise: getCalled, resolve: resolveGetCalled} = Promise.withResolvers<void>();
        const {promise: returnResouces, resolve: resolveReturnResources } = Promise.withResolvers<void>();



        vi.mocked(axiosMock.get).mockImplementation(async () => {
            resolveGetCalled();

            await returnResouces;

            return { data: testResources};
        });

        axiosMock.get('/api');

        const actionPromise = store.set(resourcesAtomFacade.loadResourcesAtom);
        
        await getCalled;
        expect(store.get(resourcesAtomFacade.resourcesLoadingAtom)).toBe(true);

        resolveReturnResources();

        await actionPromise;

        expect(store.get(resourcesAtomFacade.resourcesLoadingAtom)).toBe(false);

        expect(store.get(resourcesAtomFacade.resourcesAtom)).toStrictEqual(testResources);
    });

    test('should clear resources', async () => {
        const testResources: ResourcesPayload =[
            {
                id: '12345',
                name: 'some resource',
                unit: 'u',
                value: 10,
                timeStamp: new Date(),
            },
        ];

        vi.mocked(axiosMock.get).mockImplementation(async () => {
            return { data: testResources};
        });

        await store.set(resourcesAtomFacade.loadResourcesAtom);

        expect(store.get(resourcesAtomFacade.resourcesAtom)).not.toBe([]);

        store.set(resourcesAtomFacade.clearResourcesAtom);
        expect(store.get(resourcesAtomFacade.resourcesAtom)).toStrictEqual([]);
    });
})