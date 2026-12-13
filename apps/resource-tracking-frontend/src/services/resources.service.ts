import { useAtom, useAtomValue } from "jotai";
import type { ResourcePayload } from "../store/resource-slice"
import { resourcesAtomFacade } from "jotai-state";
import { useCallback } from "react";
import type { Container, ServiceIdentifier } from "inversify";
import { ResourcesServiceToken } from "../view-model-definitions";

export type ResourcesService = {
    resources: ResourcePayload[],
    loading: boolean;
    loadResources: () => void;
};

export type UseResourcesService = () => ResourcesService;

export const resourcesAtomsToken = Symbol('resources-atoms-token') as ServiceIdentifier<typeof resourcesAtomFacade>;

export const resourcesServiceFactory = (resourcesAtoms: typeof resourcesAtomFacade) =>
    () => useResourcesService(resourcesAtoms)

export function useResourcesService(resourcesAtoms: typeof resourcesAtomFacade): ResourcesService {
    const resources = useAtomValue(resourcesAtoms.resourcesAtom);
    const loading = useAtomValue(resourcesAtoms.resourcesLoadingAtom);
    const [, loadResourcesPriv] = useAtom(resourcesAtoms.loadResourcesAtom);

    const loadResources = useCallback(() => {
        loadResourcesPriv().catch(err => console.error(err));
    }, [loadResourcesPriv]);

    return {
        resources,
        loading,
        loadResources,
    }
}

export function initializeResourcesService(container: Container) {
    container.bind(resourcesAtomsToken).toConstantValue(resourcesAtomFacade);
    container.bind(ResourcesServiceToken).toResolvedValue(resourcesServiceFactory, [
        {
            serviceIdentifier: resourcesAtomsToken,
        }
    ]).inSingletonScope();
}