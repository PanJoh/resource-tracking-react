import { type ResourcesPayload } from '@resource-tracking/dto';
import { atom, useAtom, type Store } from 'jotai';
import { Axios } from 'axios';
import type { DoRequestService } from 'axios-http-access';

const resourcesStateAtom = atom<ResourcesPayload>([]);
const resourcesLoadingStateAtom = atom(false);

const resourcesAtom = atom(
    get => get(resourcesStateAtom),
);

const resourcesLoadingAtom = atom(
    get => get(resourcesLoadingStateAtom),
);

const setResourcesLoadingAtom = atom(
    null,
    (_get, set, loading: boolean) => set(resourcesLoadingStateAtom, loading),
);

const setResourcesAtom = atom(
    null,
    (_get, set, resources: ResourcesPayload) => {
        set(resourcesStateAtom, resources);
        set(resourcesLoadingStateAtom, false);
    },
);

const clearResourcesAtom = atom(
    null,
    (_get, set) => {
        set(resourcesStateAtom, []);
        set(resourcesLoadingStateAtom, false);
    },
);

const resourcesContextAtom = atom<DoRequestService | null>(null);

export function initializeResourcesStore(store: Store,  doRequestService: DoRequestService) {
    store.set(resourcesContextAtom, doRequestService);
}

const loadResourcesAtom = atom(
    null,
    async (get, set) => {
        const doRequestService = get(resourcesContextAtom);
        if (doRequestService == null) {
            console.error('Loading resources was initiated, but no axios instance was initialized');
            return;
        }

        set(resourcesLoadingStateAtom, true);

        const result = await doRequestService.doRequest(httpClient => httpClient.get<ResourcesPayload>('/resources'));
        if (result.type === 'response') {
            const response = result.result;
            set(setResourcesAtom, response.data);
        }

        set(resourcesLoadingStateAtom, false);
    }
);

export const resourcesAtomFacade = {
    resourcesAtom,
    resourcesLoadingAtom,
    loadResourcesAtom,
    clearResourcesAtom,
};

export function useResourcesFacade() {
    const [resources] = useAtom(resourcesAtom);
    const [resourcesLoading] = useAtom(resourcesLoadingAtom);
    const [, loadResourcesAsync] = useAtom(loadResourcesAtom);

    const loadResources = () => loadResourcesAsync()
        .catch(err => console.error(err));

    return {
        resources,
        resourcesLoading,
        loadResources,
    };
}