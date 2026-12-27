import { useAtom, useAtomValue } from "jotai";
import { type resourcesAtomFacade } from "jotai-state";
import { useCallback } from "react";
import type { Container } from "inversify";
import { ResourcesAtomsToken, ResourcesServiceToken, type ResourcesService } from "./service-definitions";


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

export function addResourcesServiceToContainer(container: Container) {
    container.bind(ResourcesServiceToken).toResolvedValue(resourcesServiceFactory, [
        {
            serviceIdentifier: ResourcesAtomsToken,
        }
    ]).inSingletonScope();
}