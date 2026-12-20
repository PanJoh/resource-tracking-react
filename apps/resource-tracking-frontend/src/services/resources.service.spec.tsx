import { vi, describe, test, beforeEach, afterEach, expect } from 'vitest';
import { atom, createStore, Provider } from 'jotai';
import { type GetResourceResponse, type ResourcesPayload } from '@resource-tracking/dto';
import { renderHook, type RenderHookResult } from '@testing-library/react';
import { resourcesServiceFactory } from './resources.service';
import { type ResourcesService } from './service-definitions';
import type { ReactNode } from 'react';
import type { resourcesAtomFacade } from 'jotai-state';


const loadResourcesSetterMock = vi.fn();
const clearResourcesSetterMock = vi.fn();
const resourcesAtom = atom<ResourcesPayload>([]);
const resourcesLoadingAtom = atom(false);
const loadResourcesAtom = atom(null, loadResourcesSetterMock);
const clearResourcesAtom = atom(null, clearResourcesSetterMock); 

const resourcesAtomsMock: typeof resourcesAtomFacade = {
    resourcesAtom: resourcesAtom,
    resourcesLoadingAtom: resourcesLoadingAtom,
    loadResourcesAtom: loadResourcesAtom,
    clearResourcesAtom: clearResourcesAtom,
};

const useResourcesService = resourcesServiceFactory(resourcesAtomsMock); 

describe('resources service unit tests', () => {
    let serviceRenderResult: RenderHookResult<ResourcesService, void>;
    const store = createStore();

    beforeEach(() => {
        function Wrapper({children}: {children: ReactNode}) {
            return <Provider store={store}>{children}</Provider>
        }

        store.set(resourcesLoadingAtom, false);
        store.set(resourcesAtom, []);
        serviceRenderResult = renderHook(useResourcesService, {
            wrapper: Wrapper,
        });

    });

    afterEach(() => vi.clearAllMocks());

    test('it should show initial values correctly', () => {

        const { loading, resources } = serviceRenderResult.result.current;

        expect(true).toBe(true);

        expect(loading).toBe(false);
        expect(resources.length).toBe(0);
    });

    test('it should return the correct values after change and rerender', () => {
        store.set(resourcesLoadingAtom, true);
        serviceRenderResult.rerender();

        let serviceResult = serviceRenderResult.result.current;
        expect(serviceResult.loading).toBe(true);
        expect(serviceResult.resources.length).toBe(0);

        const resource: GetResourceResponse = {
            id: '12345',
            name: 'A Resource',
            unit: 'U',
            value: 30,
            timeStamp: new Date(),
        }

        store.set(resourcesAtom, [resource]);
        serviceRenderResult.rerender();
        
        serviceResult = serviceRenderResult.result.current;
        expect(serviceResult.loading).toBe(true);
        expect(serviceResult.resources).toStrictEqual([resource]);
    });

    test('it should call load resourse setter function', () => {
        loadResourcesSetterMock.mockReturnValue(Promise.resolve());
        serviceRenderResult.result.current.loadResources();

        expect(loadResourcesSetterMock).toHaveBeenCalledOnce();
    })
});

