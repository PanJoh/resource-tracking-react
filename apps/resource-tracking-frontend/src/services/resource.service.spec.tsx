import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { type resourceAtomFacade, type ResourceInfo, type ResourceValueInfo} from 'jotai-state';
import { jotaiResourceServiceFactory } from './resource.service';
import { atom, createStore, Provider, type Store } from 'jotai';
import { renderHook, type RenderHookResult } from '@testing-library/react';
import type { ReactNode } from 'react';

const fetchResourceSetterMock = vi.fn();
const subscribeToResourceSetterMock = vi.fn();
const unsubFromResourceSetterMock = vi.fn();
const updateResourceValueSetterMock = vi.fn();
const clearResourceAtomSetterMock = vi.fn();
const createResourceAtomSetterMock = vi.fn();
const deleteResourceAtomSetterMock = vi.fn();
const deleteResourceAtomGetterMock = vi.fn();
const updateResourceAtomSetterMock = vi.fn();

const creatingResourceAtom = atom(false);
const resourceAtom = atom<{resourceInfo: ResourceInfo | null, resourceValueInfo: ResourceValueInfo | null}>(
    { resourceInfo: null, resourceValueInfo: null},
);
const resourceValueAtom = atom<ResourceValueInfo | null>(null);
const resourceInfoAtom = atom<ResourceInfo | null>(null);
const fetchResourceAtom = atom(null, fetchResourceSetterMock);
const subscribeToResourceAtom = atom(null, subscribeToResourceSetterMock);
const unsubFromResourceAtom = atom(null, unsubFromResourceSetterMock);
const updateResourceValueAtom = atom(null, updateResourceValueSetterMock);
const clearResourceAtom = atom(null, clearResourceAtomSetterMock);
const createResourceAtom = atom(get => get(creatingResourceAtom), createResourceAtomSetterMock);
const resourceDeletedAtom = atom<boolean | null>(null);
const deleteResourceAtom = atom(deleteResourceAtomGetterMock, deleteResourceAtomSetterMock);
const resourceLoadingAtom = atom(false);
const updateResourceAtom = atom(null, updateResourceAtomSetterMock);

const resourceAtomFacadeMock: typeof resourceAtomFacade = {
    resourceAtom,
    resourceValueAtom,
    resourceInfoAtom,
    resourceDeletedAtom,
    resourceLoadingAtom,
    fetchResourceAtom,
    subscribeToResourceAtom,
    unsubFromResourceAtom,
    updateResourceValueAtom,
    clearResourceAtom,
    createResourceAtom,
    updateResourceAtom,
    deleteResourceAtom,
};

const useResourceService = jotaiResourceServiceFactory(resourceAtomFacadeMock);

describe('resource service hook unit tests', () => {
    let useResourceServiceRenderResult: RenderHookResult<ReturnType<typeof useResourceService>, void>;
    let store: Store;

    beforeEach(() => {
        store = createStore();
        function Wrapper({children}: {children: ReactNode}) {
            return <Provider store={store}>{children}</Provider>;
        }

        useResourceServiceRenderResult = renderHook(useResourceService, {wrapper: Wrapper});
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    test('it should return correct initial values', () => {
        const { resourceInfo, resourceValueInfo, creatingResource } = useResourceServiceRenderResult.result.current

        expect(resourceInfo).toBe(null);
        expect(resourceValueInfo).toBe(null);
        expect(creatingResource).toBe(false);
    });

    test('it should return the changed values after rerender', () => {
        const testResourceInfo: ResourceInfo = {name: 'A Resource', id: '12345', unit: "U"};
        const testResourceValueInfo: ResourceValueInfo = { value: 400, timeStamp: new Date()};

        store.set(creatingResourceAtom, true);
        store.set(resourceInfoAtom, testResourceInfo);
        store.set(resourceValueAtom, testResourceValueInfo);
        store.set(resourceAtom, {resourceInfo: testResourceInfo, resourceValueInfo: testResourceValueInfo});

        useResourceServiceRenderResult.rerender();
        
        const { resourceInfo, resourceValueInfo, creatingResource } = useResourceServiceRenderResult.result.current;

        expect(resourceInfo).toStrictEqual(testResourceInfo);
        expect(resourceValueInfo).toStrictEqual(testResourceValueInfo);
        expect(creatingResource).toBe(true);
    });
});