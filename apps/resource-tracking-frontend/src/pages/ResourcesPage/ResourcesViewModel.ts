import type { CreateResourceRequest, ResourcesPayload } from "@resource-tracking/dto";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import type { Container } from "inversify";
import { ResourceServiceToken, ResourcesServiceToken, ResourcesViewModelToken, type UseResourceService } from "../../view-model-definitions";
import type { UseResourcesService } from "../../services/resources.service";

export type ResourcesViewModel = {
    initialized: boolean;
    resources: ResourcesPayload;
    showCreateResourceView: boolean;
    showLoadingIndicator: boolean;
    onCreateResource: () => void;
    onCreateResourceViewFinished: (resource?: CreateResourceRequest) => void;
}

const resourcesViewModelFactory = (
    useResourceService: UseResourceService,
    useResourcesService: UseResourcesService,
) =>
    () => useResourcesViewModel(useResourceService, useResourcesService);

export function useResourcesViewModel(
    useResourceService: UseResourceService,
    useResourcesService: UseResourcesService,
): ResourcesViewModel {
    const [showCreateResourceView, setShowCreateResourceView] = useState(false);
    const [ initialized, setInitialized ] = useState(false);
    const initRef = useRef(true);

    const {
        resources,
        loading,
        loadResources
    } = useResourcesService();
    const {creatingResource, createResource} = useResourceService();

    const onCreateResourceViewFinished = useCallback((resource?: CreateResourceRequest) => {
        setShowCreateResourceView(false);
        if (creatingResource || resource == null) {
            return;
        }

        createResource(resource);
    }, [creatingResource, createResource]);

    const onCreateResource = useCallback(() => {
        setShowCreateResourceView(true);
    }, []);

    const initialize = useEffectEvent(() => {
        loadResources();
        setInitialized(true);
    });

    useEffect(() => {
        if (!initRef.current) {
            return;
        }

        initRef.current = false;

        initialize();
    }, [initRef, loadResources]);

    const showLoadingIndicator = !initialized || loading || creatingResource;

    return {
        initialized,
        resources,
        showCreateResourceView,
        showLoadingIndicator,
        onCreateResource,
        onCreateResourceViewFinished,
    };
}

export function initializeResourcesViewModel(container: Container) {
    container.bind(ResourcesViewModelToken).toResolvedValue(resourcesViewModelFactory, [
        {
            serviceIdentifier: ResourceServiceToken,
        },
        {
            serviceIdentifier: ResourcesServiceToken,
        }
    ])
}