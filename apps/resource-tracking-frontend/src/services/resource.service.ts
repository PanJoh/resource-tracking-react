import type { Container, ServiceIdentifier } from "inversify";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { type resourceAtomFacade } from "jotai-state";
import { ResourceServiceToken, type ResourceService, ResourceAtomsToken } from "./service-definitions";
import type { CreateResourceRequest, UpdateResourceRequest } from "@resource-tracking/dto";
import { useCallback } from "react";


export const resourceAtomsToken = Symbol('resources-atoms-token') as ServiceIdentifier<typeof resourceAtomFacade>;

export const jotaiResourceServiceFactory = (resourceAtoms: typeof resourceAtomFacade) =>
        () => useJotaiResourceService(resourceAtoms);

export function useJotaiResourceService(resourceAtoms: typeof resourceAtomFacade): ResourceService {
    const resourceInfo = useAtomValue(resourceAtoms.resourceInfoAtom);
    const resourceValueInfo = useAtomValue(resourceAtoms.resourceValueAtom);
    const resourceDeleted = useAtomValue(resourceAtoms.resourceDeletedAtom);
    const [, subscribeToResource] = useAtom(resourceAtoms.subscribeToResourceAtom);
    const [, unsubscribeFromResource] = useAtom(resourceAtoms.unsubFromResourceAtom);
    const [, clearResource] = useAtom(resourceAtoms.clearResourceAtom);
    const [, updateResourceValue] = useAtom(resourceAtoms.updateResourceValueAtom);
    const [creatingResource, createResourcePriv ] = useAtom(resourceAtoms.createResourceAtom);
    const [deletingResource, deleteResourcePriv ] = useAtom(resourceAtoms.deleteResourceAtom);
    const updateResourcePriv = useSetAtom(resourceAtoms.updateResourceAtom);
    const resourceLoading = useAtomValue(resourceAtoms.resourceLoadingAtom);

    const createResource = useCallback((resource: CreateResourceRequest) => {
        createResourcePriv(resource).catch(err => console.error(err));
    }, [createResourcePriv]);

    const deleteResource = useCallback((id: string) => {
        deleteResourcePriv(id).catch(err => console.error(err));
    }, [deleteResourcePriv]);

    const updateResource = useCallback((resourceUpdate: UpdateResourceRequest) => {
        if (resourceInfo == null) {
            return;
        }

        updateResourcePriv(resourceInfo.id, resourceUpdate).catch(err => console.error(err));   
    }, [resourceInfo, updateResourcePriv]);

    return {
        resourceInfo,
        resourceValueInfo,
        resourceLoading,
        resourceDeleted,
        creatingResource,
        deletingResource,
        updateResource,
        subscribeToResource,
        unsubscribeFromResource,
        clearResource,
        updateResourceValue,
        createResource,
        deleteResource,
    };
}

export function addResourceServiceToContainer(container: Container) {
    container.bind(ResourceServiceToken).toResolvedValue(jotaiResourceServiceFactory, [
        {
            serviceIdentifier: ResourceAtomsToken,
        }
    ]).inSingletonScope();
}