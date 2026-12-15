import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { useParams } from "react-router";
import type { ResourceInfo, ResourceValueInfo } from "jotai-state";
import type { Container } from "inversify";
import { ResourceServiceToken, ResourceViewModelToken, type UseResourceService } from "../../view-model-definitions";
import type { UpdateResourceRequest } from "@resource-tracking/dto";

export type ResourceViewModel = {
    updateResourceValue: (addent: number) => void;
    resourceValueInfo: ResourceValueInfo | null;
    onUpdateResourceDialogClosed: (resource?: UpdateResourceRequest) => void;
    onUpdateResource: () => void;
    resourceInfo: ResourceInfo | null;
    resourceDeleted: boolean | null;
    showUpdateResourceDialog: boolean;
    loading: boolean;
    updateResourceInitialValues: UpdateResourceRequest;
}

export type useResourceViewModelHook = () => ResourceViewModel;

const resourceViewModelFactory = (useResourceService: UseResourceService) => 
    () => useResourceViewModel(useResourceService);

export function initializeResourceViewModel(container: Container) {
    container.bind(ResourceViewModelToken).toResolvedValue(resourceViewModelFactory, [
        {
            serviceIdentifier: ResourceServiceToken,
        },
    ]);
} 

export function useResourceViewModel(useResourceService: UseResourceService): ResourceViewModel {
    const params = useParams();
    const [initialized, setInitialized] = useState(false);
    const [showUpdateResourceDialog, setShowUpdateResourceDialog] = useState(false);
    const runInit = useRef(true);
    const subscribed = useRef(false);

    const {
        resourceInfo,
        resourceValueInfo,
        resourceLoading,
        resourceDeleted,
        subscribeToResource,
        unsubscribeFromResource,
        clearResource,
        updateResourceValue,
        updateResource,
    } = useResourceService();


    const resourceId = params.id!;

    const onUpdateResourceValue = useCallback((addent: number) => {
        updateResourceValue(addent);
    }, [updateResourceValue]);

    const initialize = useEffectEvent(() => {
        clearResource();

        if (subscribed.current) {
            unsubscribeFromResource();
        }
        subscribeToResource(resourceId);
        subscribed.current = true;
        setInitialized(true);
    });

    const unInitialize = useEffectEvent(() => {
        console.log('running uninitialization for resource')
        unsubscribeFromResource();
    });

    const onUpdateResourceDialogClosed = useCallback((resource?: UpdateResourceRequest) => {
        if (resource == null || resourceInfo == null) {
            setShowUpdateResourceDialog(false);
            return;
        }

        updateResource(resource);
        setShowUpdateResourceDialog(false);
    }, [resourceInfo, updateResource]);

    const onUpdateResource = useCallback(() => {
        setShowUpdateResourceDialog(true);
    }, []);

    useEffect(() => {
        if (resourceInfo != null && resourceInfo.id != resourceId) {
            runInit.current = true;
        }

        if (!runInit.current) {
            return;
        }

        runInit.current = false;

        initialize();
    }, [resourceId, resourceInfo]);


    useEffect(() => {
        console.log('effect for unmount');
        return () => {
            unInitialize();
            runInit.current = true;
        };
    }, []);

    const loading = !initialized || resourceInfo == null || resourceLoading;

    const updateResourceInitialValues: UpdateResourceRequest = {
        name: resourceInfo?.name ?? '',
        unit: resourceInfo?.unit ?? '',
        value: resourceValueInfo?.value ?? 0,
    }

    return {
        updateResourceValue: onUpdateResourceValue,
        onUpdateResourceDialogClosed,
        onUpdateResource,
        resourceValueInfo,
        resourceInfo,
        resourceDeleted,
        showUpdateResourceDialog,
        updateResourceInitialValues,
        loading,
    }
}