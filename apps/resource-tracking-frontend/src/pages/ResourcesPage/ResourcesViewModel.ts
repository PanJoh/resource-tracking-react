import type { CreateResourceRequest, ResourcesPayload } from "@resource-tracking/dto";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Container } from "inversify";
import { ResourceServiceToken, ResourcesServiceToken, ResourcesViewModelToken, type UseResourceService } from "../../view-model-definitions";
import type { UseResourcesService } from "../../services/resources.service";
import { useLocalStore } from "../../lib/local-store/index.ts";
import { ReloadResourcesServiceToken, type UseReloadResourcesService } from "../../services/reload-resources.service.ts";

export type ResourcesViewModel = {
    initialized: boolean;
    resources: ResourcesPayload;
    showCreateResourceView: boolean;
    showConfirmDeleteResourceView: boolean;
    showLoadingIndicator: boolean;
    onCreateResource: () => void;
    onDeleteResource: (id: string) => void;
    onCreateResourceViewFinished: (resource?: CreateResourceRequest) => void;
    onConfirmDeleteResourceViewFinished: (decision: 'cancel' | 'confirm') => void;
}

const resourcesViewModelFactory = (
    useResourceService: UseResourceService,
    useResourcesService: UseResourcesService,
    useReloadResourcesService: UseReloadResourcesService,
) =>
    () => useResourcesViewModel(useResourceService, useResourcesService, useReloadResourcesService);

export function useResourcesViewModel(
    useResourceService: UseResourceService,
    useResourcesService: UseResourcesService,
    useReloadResourcesService: UseReloadResourcesService,
): ResourcesViewModel {
    const [showCreateResourceView, setShowCreateResourceView] = useState(false);
    const [showConfirmDeleteResourceView, setShowConfirmDeleteResourceView] = useState(false);
    const [ initialized, setInitialized ] = useLocalStore(false);
    const initRef = useRef(true);
    const idForDeleteResourceRef = useRef<string | null>(null);
    const reloadResourcesService = useReloadResourcesService();

    const {
        resources,
        loading,
        loadResources
    } = useResourcesService();
    const {creatingResource, deletingResource, createResource, deleteResource} = useResourceService();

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

    const onConfirmDeleteResourceViewFinished = useCallback((decision: 'cancel' | 'confirm') => {
        setShowConfirmDeleteResourceView(false);
        if (deletingResource || decision === 'cancel') {
            return;
        }

        if (idForDeleteResourceRef.current == null) {
            return;
        }
        
        deleteResource(idForDeleteResourceRef.current);
    }, [deletingResource, deleteResource]);

    const onDeleteResource = useCallback((id: string) => {
        if (deletingResource) {
            return;
        }

        idForDeleteResourceRef.current = id;

        setShowConfirmDeleteResourceView(true);
    }, [deletingResource]);

    useEffect(() => {
        if (!initRef.current) {
            return;
        }

        initRef.current = false;
        loadResources();
        setInitialized(true);
    }, [loadResources, setInitialized, reloadResourcesService]);

    useEffect(() => {
        reloadResourcesService.start();
        return () => reloadResourcesService.stop();
    }, [reloadResourcesService]);

    const showLoadingIndicator = !initialized || loading || creatingResource || deletingResource;

    return {
        initialized,
        resources,
        showCreateResourceView,
        showConfirmDeleteResourceView,
        showLoadingIndicator,
        onCreateResource,
        onDeleteResource,
        onCreateResourceViewFinished,
        onConfirmDeleteResourceViewFinished,
    };
}

export function initializeResourcesViewModel(container: Container) {
    container.bind(ResourcesViewModelToken).toResolvedValue(resourcesViewModelFactory, [
        {
            serviceIdentifier: ResourceServiceToken,
        },
        {
            serviceIdentifier: ResourcesServiceToken,
        },
        {
            serviceIdentifier: ReloadResourcesServiceToken,
        }
    ])
}