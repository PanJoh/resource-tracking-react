import { useAtom, useAtomValue } from "jotai";
import type { ResourcePayload } from "../store/resource-slice"
import { resourcesAtomFacade } from "jotai-state";
import { useCallback } from "react";
import type { Container } from "inversify";
import { ResourcesServiceToken } from "../view-model-definitions";

export type ResourcesService = {
    resources: ResourcePayload[],
    loading: boolean;
    loadResources: () => void;
};

export type UseResourcesService = () => ResourcesService;

export function useResourcesServcie(): ResourcesService {
    const resources = useAtomValue(resourcesAtomFacade.resourcesAtom);
    const loading = useAtomValue(resourcesAtomFacade.resourcesLoadingAtom);
    const [, loadResourcesPriv] = useAtom(resourcesAtomFacade.loadResourcesAtom);

    const loadResources = useCallback(() => {
        loadResourcesPriv().catch(err => console.error(err));
    }, [loadResourcesPriv]);

    return {
        resources,
        loading,
        loadResources,
    }
}

export function initializeResourcesServiceForContainer(container: Container) {
    container.bind(ResourcesServiceToken).toConstantValue(useResourcesServcie);
}