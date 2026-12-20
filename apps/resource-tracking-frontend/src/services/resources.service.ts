import { useAtom, useAtomValue } from "jotai";
import { resourcesAtomFacade } from "jotai-state";
import { useCallback } from "react";
import type { Container, ServiceIdentifier } from "inversify";
import { ResourcesServiceToken, type ResourcesService } from "./service-definitions";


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

export function addResourcesServiceToContainer(container: Container) {
    container.bind(resourcesAtomsToken).toConstantValue(resourcesAtomFacade);
    container.bind(ResourcesServiceToken).toResolvedValue(resourcesServiceFactory, [
        {
            serviceIdentifier: resourcesAtomsToken,
        }
    ]).inSingletonScope();
}