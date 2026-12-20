import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { type ResourceService } from '../../services/service-definitions';
import type { ResourceInfo, ResourceValueInfo } from 'jotai-state';
import { useResourceViewModel } from './ResourceViewModel';
import { renderHook, type RenderHookResult } from '@testing-library/react';
import type { ResourceViewModel } from '../../view-model-definitions';

const paramsMock = vi.hoisted(() => ({id: '12345'}));

vi.mock('react-router', async (importOriginal) => {
    const mod = await importOriginal<object>();

    return {
        ...mod,
        useParams: () => paramsMock,
    };
});

const resourceInfo: ResourceInfo = {
    id: '12345',
    name: 'some-resource',
    unit: '€',
};

const resourceValueInfo: ResourceValueInfo = {
    value: 10,
    timeStamp: new Date(),
};

const subscribeToResourceMock = vi.fn();
const unsubscribeFromResourceMock = vi.fn();
const clearResourceMock = vi.fn();
const updateResourceValueMock = vi.fn();
const createResourceMock = vi.fn();
const updateResourceMock = vi.fn();
const deleteResourceMock = vi.fn();


const resourceServiceMock: ResourceService = {
    resourceInfo: null,
    resourceValueInfo: null,
    resourceLoading: false,
    resourceDeleted: false,
    creatingResource: false,
    deletingResource: false,
    subscribeToResource: subscribeToResourceMock,
    unsubscribeFromResource: unsubscribeFromResourceMock,
    clearResource: clearResourceMock,
    updateResourceValue: updateResourceValueMock,
    createResource: createResourceMock,
    updateResource: updateResourceMock,
    deleteResource: deleteResourceMock,
};

const useResourceServiceMock = () => resourceServiceMock;

const useViewModelWrapper = () => useResourceViewModel(useResourceServiceMock);

describe('resource view model unit tests', () => {
    let renderVMResult: RenderHookResult<ResourceViewModel, undefined>;

    beforeEach(() => {
        renderVMResult = renderHook(useViewModelWrapper);
    });

    afterEach(() => {
        vi.clearAllMocks();
        
        resourceInfo.id = '12345';
        resourceInfo.name = 'some-resource';
        resourceInfo.unit = '€';

        resourceValueInfo.value = 10;
        resourceValueInfo.timeStamp = new Date();

        resourceServiceMock.resourceInfo = null;
        resourceServiceMock.resourceValueInfo = null;
        resourceServiceMock.resourceLoading = false;
        resourceServiceMock.deletingResource = false;
        resourceServiceMock.resourceDeleted = false;
        resourceServiceMock.creatingResource = false;
    });

    test('should initialize', () => {
        expect(clearResourceMock).toHaveBeenCalled();
        expect(subscribeToResourceMock).toHaveBeenCalledWith('12345');
    });

    test('should uninitialize', () => {
        renderVMResult.unmount();

        expect(unsubscribeFromResourceMock).toHaveBeenCalled();
    });

    test('should return loading is true', () => {
        resourceServiceMock.resourceLoading = true;
        
        renderVMResult.rerender();

        let loading = renderVMResult.result.current.loading;
        expect(loading).toBe(true);

        resourceServiceMock.resourceInfo = resourceInfo;
        resourceServiceMock.resourceValueInfo = resourceValueInfo;
        renderVMResult.rerender();

        loading = renderVMResult.result.current.loading;
        expect(loading).toBe(true);

        resourceServiceMock.resourceInfo = null;
        resourceServiceMock.resourceValueInfo = null;
        resourceServiceMock.resourceLoading = false;
        renderVMResult.rerender();

        loading = renderVMResult.result.current.loading;
        expect(loading).toBe(true);
    });

    test('should return loading is false', () => {
        resourceServiceMock.resourceInfo = resourceInfo;
        resourceServiceMock.resourceValueInfo = resourceValueInfo;
        resourceServiceMock.resourceLoading = false;
        renderVMResult.rerender();

        const loading = renderVMResult.result.current.loading;

        expect(loading).toBe(false);
    });

    test('should return correct resource values', () => {
        resourceServiceMock.resourceInfo = resourceInfo;
        resourceServiceMock.resourceValueInfo = resourceValueInfo;
        resourceServiceMock.resourceLoading = false;
        renderVMResult.rerender();

        const { loading, resourceValueInfo: valueInfo, resourceInfo: info} = renderVMResult.result.current;

        expect(loading).toBe(false);
        expect(valueInfo).toBe(resourceValueInfo);
        expect(info).toBe(resourceInfo);
    });

    test('should return deleted is false', () => {
        const { resourceDeleted } = renderVMResult.result.current;

        expect(resourceDeleted).toBe(false);
    });

    test('should return deleted is true', () => {
        resourceServiceMock.resourceDeleted = true;

        renderVMResult.rerender();

        const { resourceDeleted } = renderVMResult.result.current;

        expect(resourceDeleted).toBe(true);
    });

    test('should call updateResourceValue', () => {
        const vm = renderVMResult.result.current;
        vm.updateResourceValue(20);

        expect(updateResourceValueMock).toHaveBeenCalledWith(20);
    });

    test('should show correct update dialog initial values', () => {
        let vm = renderVMResult.result.current;

        expect(vm.updateResourceInitialValues).toStrictEqual({ name: '', unit: '', value: 0});

        resourceServiceMock.resourceInfo = resourceInfo;
        resourceServiceMock.resourceValueInfo = resourceValueInfo;
        renderVMResult.rerender();

        vm = renderVMResult.result.current;

        expect(vm.updateResourceInitialValues).toStrictEqual({ name: 'some-resource', unit: '€', value: 10});
    });

    test('should return correct values for showUpdateResourceDialog', () => {
        const vmResult = renderVMResult.result;
        let vm = vmResult.current;

        expect(vm.showUpdateResourceDialog).toBe(false);

        vm.onUpdateResource();
        renderVMResult.rerender();

        vm = vmResult.current;
        expect(vm.showUpdateResourceDialog).toBe(true);
    });

    test('should handle resource dialog closed with values correctly', () => {
        const vmResult = renderVMResult.result;
        const updateValues = { name: 'some-other-resource', unit: 'm', value: 2000};

        resourceServiceMock.resourceInfo = resourceInfo;
        renderVMResult.rerender();

        let vm = vmResult.current;
        vm.onUpdateResourceDialogClosed(updateValues);

        expect(updateResourceMock).toHaveBeenCalledWith(updateValues);

        renderVMResult.rerender();
        
        vm = vmResult.current;
        expect(vm.showUpdateResourceDialog).toBe(false);
    });

    test('should handle resource dialog closed without values correctly', () => {
        const vmResult = renderVMResult.result;
        const updateValues = { name: 'some-other-resource', unit: 'm', value: 2000};

        resourceServiceMock.resourceInfo = resourceInfo;
        renderVMResult.rerender();

        let vm = vmResult.current;
        vm.onUpdateResourceDialogClosed(updateValues);

        expect(updateResourceMock).not.toHaveBeenCalledWith();

        renderVMResult.rerender();
        
        vm = vmResult.current;
        expect(vm.showUpdateResourceDialog).toBe(false);
    });

});